from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Response,
    UploadFile,
)
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, require_admin
from app.db.session import get_db
from app.models.enums import ResourceType
from app.models.user import User
from app.schemas.resource import (
    ResourceFileResponse,
    ResourceRejectRequest,
    ResourceResponse,
    ResourceReviewResponse,
    ResourceUploadResponse,
)
from app.services.resource import (
    approve_resource,
    create_resource,
    get_pending_resources,
    get_resource,
    get_resource_file,
    get_resources,
    reject_resource,
)

router = APIRouter(
    prefix="/resources",
    tags=["Resources"],
)

DB_DEPENDENCY = Depends(get_db)


@router.get("", response_model=list[ResourceResponse])
def list_resources(
    subject_id: int,
    module_id: int | None = None,
    resource_type: ResourceType | None = None,
    db: Session = DB_DEPENDENCY,
):
    return get_resources(
        db,
        subject_id,
        module_id,
        resource_type,
    )


@router.get(
    "/pending",
    response_model=list[ResourceReviewResponse],
)
def list_pending_resources(
    _admin: Annotated[User, Depends(require_admin)],
    db: Session = DB_DEPENDENCY,
):
    return get_pending_resources(db)


@router.get("/{resource_id}", response_model=ResourceResponse)
def resource_details(
    resource_id: int,
    db: Session = DB_DEPENDENCY,
):
    resource = get_resource(db, resource_id)

    if resource is None:
        raise HTTPException(
            status_code=404,
            detail="Resource not found",
        )

    return resource


@router.post(
    "",
    response_model=ResourceUploadResponse,
    status_code=201,
)
def upload_resource(
    title: Annotated[str, Form()],
    subject_id: Annotated[int, Form()],
    resource_type: Annotated[ResourceType, Form()],
    file: Annotated[UploadFile, File()],
    current_user: Annotated[User, Depends(get_current_user)],
    module_id: Annotated[int | None, Form()] = None,
    db: Session = DB_DEPENDENCY,
):
    return create_resource(
        db=db,
        title=title,
        subject_id=subject_id,
        module_id=module_id,
        resource_type=resource_type,
        file=file,
        uploaded_by=current_user.id,
    )


@router.get(
    "/{resource_id}/file",
    response_model=ResourceFileResponse,
)
def resource_file(
    resource_id: int,
    response: Response,
    download: bool = False,
    db: Session = DB_DEPENDENCY,
):
    response.headers["Cache-Control"] = "no-store"

    return get_resource_file(
        db,
        resource_id,
        download,
    )


@router.post(
    "/{resource_id}/approve",
    response_model=ResourceReviewResponse,
)
def approve(
    resource_id: int,
    admin: Annotated[User, Depends(require_admin)],
    db: Session = DB_DEPENDENCY,
):
    return approve_resource(db, resource_id, admin.id)


@router.post(
    "/{resource_id}/reject",
    response_model=ResourceReviewResponse,
)
def reject(
    resource_id: int,
    body: ResourceRejectRequest,
    admin: Annotated[User, Depends(require_admin)],
    db: Session = DB_DEPENDENCY,
):
    return reject_resource(db, resource_id, admin.id, body.reason)


@router.get(
    "/{resource_id}/review-file",
    response_model=ResourceFileResponse,
)
def review_resource_file(
    resource_id: int,
    response: Response,
    _admin: Annotated[User, Depends(require_admin)],
    download: bool = False,
    db: Session = DB_DEPENDENCY,
):
    response.headers["Cache-Control"] = "no-store"

    return get_resource_file(
        db,
        resource_id,
        download,
        any_status=True,
    )
