# PostgreSQL table definitions

from app.models.branch import Branch
from app.models.curriculum import Curriculum
from app.models.module import Module
from app.models.resource import Resource
from app.models.resource_chunk import ResourceChunk
from app.models.resource_ingestion import ResourceIngestion
from app.models.resource_page import ResourcePage
from app.models.scheme import Scheme
from app.models.subject import Subject
from app.models.user import User

__all__ = [
    "Branch",
    "Curriculum",
    "Module",
    "Resource",
    "ResourceChunk",
    "ResourceIngestion",
    "ResourcePage",
    "Scheme",
    "Subject",
    "User",
]
