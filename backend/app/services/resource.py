import logging
from datetime import UTC, datetime
from hashlib import sha256

from botocore.exceptions import BotoCoreError, ClientError
from fastapi import HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.enums import ResourceStatus, ResourceType
from app.models.module import Module
from app.models.resource import Resource
from app.models.subject import Subject
from app.schemas.resource import ResourceFileResponse
from app.services.file_validation import validate_file
from app.services.storage import (
    delete_file,
    generate_file_url,
    generate_storage_key,
    upload_file,
)

logger = logging.getLogger(__name__)


def get_resources(
    db: Session,
    subject_id: int,
    module_id: int | None = None,
    resource_type: ResourceType | None = None,
) -> list[Resource]:

    stmt = select(Resource).where(
        Resource.subject_id == subject_id,
        Resource.status == ResourceStatus.APPROVED,
    )

    if module_id is not None:
        stmt = stmt.where(Resource.module_id == module_id)

    if resource_type is not None:
        stmt = stmt.where(Resource.resource_type == resource_type)

    stmt = stmt.order_by(
        Resource.created_at.desc(),
        Resource.id.desc(),
    )

    return list(db.scalars(stmt).all())


def get_resource(
    db: Session,
    resource_id: int,
) -> Resource | None:

    stmt = select(Resource).where(
        Resource.id == resource_id,
        Resource.status == ResourceStatus.APPROVED,
    )

    return db.scalars(stmt).one_or_none()


def validate_academic_mapping(
    db: Session,
    subject_id: int,
    module_id: int | None,
) -> None:

    subject = db.get(Subject, subject_id)

    if subject is None:
        raise HTTPException(
            status_code=404,
            detail="Subject not found",
        )

    if module_id is not None:
        module = db.get(Module, module_id)

        if module is None:
            raise HTTPException(
                status_code=404,
                detail="Module not found",
            )

        if module.subject_id != subject_id:
            raise HTTPException(
                status_code=400,
                detail="Module does not belong to the selected subject",
            )


def check_duplicate(
    db: Session,
    file_hash: str,
    subject_id: int,
    module_id: int | None,
    resource_type: ResourceType,
) -> None:

    stmt = (
        select(Resource.id)
        .where(
            Resource.file_hash == file_hash,
            Resource.subject_id == subject_id,
            Resource.module_id == module_id,
            Resource.resource_type == resource_type,
            Resource.status.in_(
                [
                    ResourceStatus.PENDING,
                    ResourceStatus.APPROVED,
                ]
            ),
        )
        .limit(1)
    )

    existing = db.scalars(stmt).first()

    if existing is not None:
        raise HTTPException(
            status_code=409,
            detail="This resource already exists",
        )


def create_resource(
    db: Session,
    title: str,
    subject_id: int,
    module_id: int | None,
    resource_type: ResourceType,
    file: UploadFile,
    uploaded_by: int,
) -> Resource:

    title = title.strip()

    if not title or len(title) > 250:
        raise HTTPException(
            status_code=400,
            detail="Invalid resource title",
        )

    validate_academic_mapping(db, subject_id, module_id)

    filename, content, extension, content_type = validate_file(file)

    file_hash = sha256(content).hexdigest()

    check_duplicate(
        db,
        file_hash,
        subject_id,
        module_id,
        resource_type,
    )

    storage_key = generate_storage_key(
        subject_id,
        extension,
    )

    resource = Resource(
        title=title,
        subject_id=subject_id,
        module_id=module_id,
        resource_type=resource_type,
        storage_key=storage_key,
        file_name=filename,
        content_type=content_type,
        file_size=len(content),
        file_hash=file_hash,
        status=ResourceStatus.PENDING,
        uploaded_by=uploaded_by,
    )

    try:
        db.add(resource)
        db.flush()

    except SQLAlchemyError as exc:
        db.rollback()

        logger.exception("Resource metadata insertion failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to create resource",
        ) from exc

    try:
        upload_file(
            storage_key,
            content,
            content_type,
        )

    except (BotoCoreError, ClientError) as exc:
        db.rollback()

        try:
            delete_file(storage_key)
        except (BotoCoreError, ClientError):
            logger.exception(
                "Failed to clean up object: %s",
                storage_key,
            )

        raise HTTPException(
            status_code=502,
            detail="File storage upload failed",
        ) from exc

    try:
        db.commit()

    except SQLAlchemyError as exc:
        db.rollback()

        logger.exception(
            "Resource commit failed; verify object: %s",
            storage_key,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to complete resource upload",
        ) from exc

    return resource


def get_resource_file(
    db: Session,
    resource_id: int,
    download: bool = False,
    any_status: bool = False,
) -> ResourceFileResponse:

    if any_status:
        resource = db.get(Resource, resource_id)
    else:
        resource = get_resource(db, resource_id)

    if resource is None:
        raise HTTPException(
            status_code=404,
            detail="Resource not found",
        )

    viewable_types = {
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
        "text/plain",
    }

    should_download = download or resource.content_type not in viewable_types

    expires_in = 300 if should_download else 21600

    try:
        url = generate_file_url(
            storage_key=resource.storage_key,
            expires_in=expires_in,
            file_name=resource.file_name,
            download=should_download,
        )

    except (BotoCoreError, ClientError) as exc:
        logger.exception("Failed to generate resource URL")

        raise HTTPException(
            status_code=502,
            detail="Unable to access resource file",
        ) from exc

    return ResourceFileResponse(
        url=url,
        file_name=resource.file_name,
        content_type=resource.content_type,
        expires_in=expires_in,
        download=should_download,
    )


def get_pending_resource(
    db: Session,
    resource_id: int,
) -> Resource:

    stmt = select(Resource).where(Resource.id == resource_id).with_for_update()

    resource = db.scalars(stmt).one_or_none()

    if resource is None:
        raise HTTPException(
            status_code=404,
            detail="Resource not found",
        )

    if resource.status != ResourceStatus.PENDING:
        raise HTTPException(
            status_code=409,
            detail="Resource has already been reviewed",
        )

    return resource


def save_review(db: Session, resource: Resource) -> Resource:
    try:
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Resource review commit failed")
        raise HTTPException(
            status_code=500,
            detail="Unable to save review",
        ) from exc

    db.refresh(resource)
    return resource


def approve_resource(
    db: Session,
    resource_id: int,
    reviewer_id: int,
) -> Resource:
    resource = get_pending_resource(db, resource_id)

    resource.status = ResourceStatus.APPROVED
    resource.rejection_reason = None
    resource.reviewed_by = reviewer_id
    resource.reviewed_at = datetime.now(UTC)

    return save_review(db, resource)


def reject_resource(
    db: Session,
    resource_id: int,
    reviewer_id: int,
    reason: str,
) -> Resource:

    reason = reason.strip()

    if not reason:
        raise HTTPException(
            status_code=400,
            detail="Rejection reason is required",
        )

    resource = get_pending_resource(db, resource_id)

    resource.status = ResourceStatus.REJECTED
    resource.rejection_reason = reason
    resource.reviewed_by = reviewer_id
    resource.reviewed_at = datetime.now(UTC)

    resource = save_review(db, resource)

    try:
        delete_file(resource.storage_key)

    except (BotoCoreError, ClientError) as exc:
        logger.exception(
            "Rejected resource file deletion failed: %s",
            resource.storage_key,
        )

        raise HTTPException(
            status_code=502,
            detail="Resource rejected, but file deletion failed. Storage cleanup required.",
        ) from exc

    return resource


def get_pending_resources(
    db: Session,
) -> list[Resource]:  ##admins review in upload order
    stmt = (
        select(Resource)
        .where(Resource.status == ResourceStatus.PENDING)
        .order_by(Resource.created_at.asc(), Resource.id.asc())
    )

    return list(db.scalars(stmt).all())
