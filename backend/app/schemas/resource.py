from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import ResourceStatus, ResourceType


class ResourceResponse(BaseModel):
    id: int
    subject_id: int
    module_id: int | None
    title: str
    resource_type: ResourceType
    file_name: str
    content_type: str
    file_size: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ResourceUploadResponse(ResourceResponse):
    status: ResourceStatus


class ResourceFileResponse(BaseModel):
    url: str
    file_name: str
    content_type: str
    expires_in: int
    download: bool


class ResourceRejectRequest(BaseModel):
    reason: str = Field(min_length=1, max_length=1000)


class ResourceReviewResponse(ResourceUploadResponse):
    uploaded_by: int  ##u can see who uploaded
    rejection_reason: str | None
    reviewed_by: int | None
    reviewed_at: datetime | None
