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
    