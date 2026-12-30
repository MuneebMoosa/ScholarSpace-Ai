from datetime import datetime

from pgvector.sqlalchemy import VECTOR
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


class ResourceChunk(Base):
    __tablename__ = "resource_chunks"

    __table_args__ = (
        UniqueConstraint(
            "page_id",
            "chunk_index",
            name="uq_page_chunk_index",
        ),
        CheckConstraint(
            "chunk_index >= 0",
            name="ck_chunk_index",
        ),
        CheckConstraint(
            "token_count > 0",
            name="ck_chunk_token_count",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)

    page_id: Mapped[int] = mapped_column(
        ForeignKey("resource_pages.id", ondelete="CASCADE"),
    )

    chunk_index: Mapped[int]

    content: Mapped[str] = mapped_column(Text)

    embedding: Mapped[list[float]] = mapped_column(VECTOR(768))

    token_count: Mapped[int]

    element_refs: Mapped[list] = mapped_column(
        JSONB,
        default=list,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
