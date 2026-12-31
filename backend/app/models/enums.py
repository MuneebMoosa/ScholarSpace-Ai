from enum import StrEnum


class ResourceType(StrEnum):
    NOTES = "notes"
    SYLLABUS = "syllabus"
    PYQ = "pyq"
    OTHER = "other"


class ResourceStatus(StrEnum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class UserRole(StrEnum):
    STUDENT = "student"
    ADMIN = "admin"


class IngestionStatus(StrEnum):
    QUEUED = "queued"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    UNSUPPORTED = "unsupported"
    NEEDS_REVIEW = "needs_review"
