from sqlalchemy import CheckConstraint, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Curriculum(Base):
    __tablename__ = "curriculum"

    __table_args__ = (
        UniqueConstraint(
            "branch_id",
            "subject_id",
            "semester",
            name="uq_curriculum_branch_subject_semester",
        ),
        CheckConstraint(
            "semester BETWEEN 1 AND 8",
            name="ck_curriculum_semester",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)

    branch_id: Mapped[int] = mapped_column(
        ForeignKey("branches.id"),
        index=True,
    )

    subject_id: Mapped[int] = mapped_column(
        ForeignKey("subjects.id"),
        index=True,
    )

    semester: Mapped[int]
