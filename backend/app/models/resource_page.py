from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ResourcePage(Base):
    __tablename__ = "resource_pages"

    __table_args__ = (
        UniqueConstraint(
            "ingestion_id",
            "page_number",
            name="uq_ingestion_page_number",
        ),
        CheckConstraint(
            "page_number >= 1",
            name="ck_resource_page_number",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)

    ingestion_id: Mapped[int] = mapped_column(
        ForeignKey("resource_ingestions.id", ondelete="CASCADE"),
    )

    page_number: Mapped[int]

    content: Mapped[str] = mapped_column(Text)

    elements: Mapped[dict] = mapped_column(
        JSONB,
        default=dict,
    )

    source_location: Mapped[dict] = mapped_column(
        JSONB,
        default=dict,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
