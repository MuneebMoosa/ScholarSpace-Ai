from sqlalchemy import CheckConstraint, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Module(Base):
    __tablename__ = "modules"

    __table_args__ = (
        UniqueConstraint(
            "subject_id",
            "number",
            name="uq_module_subject_number",
        ),
        UniqueConstraint(
            "subject_id",
            "id",
            name="uq_module_subject_id",
        ),
        CheckConstraint(
            "number >= 1",
            name="ck_module_number",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)

    subject_id: Mapped[int] = mapped_column(
        ForeignKey("subjects.id"),
    )

    number: Mapped[int]

    title: Mapped[str | None] = mapped_column(String(200))
