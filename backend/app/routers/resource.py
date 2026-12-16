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

from app.db.session import get_db
from app.models.enums import ResourceType
from app.schemas.resource import (
    ResourceFileResponse,
    ResourceResponse,
    ResourceUploadResponse,
)
from app.services.resource import (
    create_resource,
    get_resource,
    get_resource_file,
    get_resources,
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


# TODO: Integrate with Shibin's authentication dependency.
def require_uploader_id() -> int:
    raise HTTPException(
        status_code=503,
        detail="Authentication integration pending",
    )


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
    uploaded_by: Annotated[int, Depends(require_uploader_id)],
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
        uploaded_by=uploaded_by,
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