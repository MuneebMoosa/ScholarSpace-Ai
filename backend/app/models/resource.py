from datetime import datetime

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    ForeignKeyConstraint,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models.enums import ResourceStatus, ResourceType


class Resource(Base):
    __tablename__ = "resources"

    __table_args__ = (
        ForeignKeyConstraint(
            ["subject_id", "module_id"],
            ["modules.subject_id", "modules.id"],
            name="fk_resource_subject_module",
        ),
        CheckConstraint(
            "file_size > 0",
            name="ck_resource_file_size",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)

    # Academic categorization
    subject_id: Mapped[int] = mapped_column(
        ForeignKey("subjects.id"),
        index=True,
    )

    module_id: Mapped[int | None] = mapped_column(index=True)

    title: Mapped[str] = mapped_column(String(250))

    resource_type: Mapped[ResourceType] = mapped_column(
        Enum(ResourceType, name="resource_type")
    )

    # File metadata
    storage_key: Mapped[str] = mapped_column(
        String(1024),
        unique=True,
    )

    file_name: Mapped[str] = mapped_column(String(255))
    content_type: Mapped[str] = mapped_column(String(150))
    file_size: Mapped[int] = mapped_column(BigInteger)
    file_hash: Mapped[str] = mapped_column(String(64), index=True)

    # Approval workflow
    status: Mapped[ResourceStatus] = mapped_column(
        Enum(ResourceStatus, name="resource_status"),
        server_default=ResourceStatus.PENDING.name,
        index=True,
    )

    rejection_reason: Mapped[str | None] = mapped_column(Text)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    uploaded_by: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        index=True,
    )

    reviewed_by: Mapped[int | None] = mapped_column(
        ForeignKey("users.id"),
        index=True,
    )
