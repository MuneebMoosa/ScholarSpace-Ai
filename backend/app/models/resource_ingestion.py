from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models.enums import IngestionStatus


class ResourceIngestion(Base):
    __tablename__ = "resource_ingestions"

    __table_args__ = (
        CheckConstraint(
            "attempts >= 0",
            name="ck_ingestion_attempts",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)

    resource_id: Mapped[int] = mapped_column(
        ForeignKey("resources.id", ondelete="CASCADE"),
        unique=True,
    )

    status: Mapped[IngestionStatus] = mapped_column(
        Enum(IngestionStatus, name="ingestion_status"),
        server_default=IngestionStatus.QUEUED.name,
        index=True,
    )

    attempts: Mapped[int] = mapped_column(server_default="0")

    error_message: Mapped[str | None] = mapped_column(Text)

    embedding_model: Mapped[str | None] = mapped_column(String(100))

    pipeline_version: Mapped[str] = mapped_column(String(30))

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
