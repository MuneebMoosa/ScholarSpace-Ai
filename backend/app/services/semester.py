from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.curriculum import Curriculum
from app.models.subject import Subject


def get_semesters(
    db: Session,
    scheme_id: int,
    branch_id: int,
) -> list[int]:

    stmt = (
        select(Curriculum.semester)
        .join(Subject, Curriculum.subject_id == Subject.id)
        .where(
            Subject.scheme_id == scheme_id,
            Curriculum.branch_id == branch_id,
        )
        .distinct()
        .order_by(Curriculum.semester)
    )

    return list(db.scalars(stmt).all())
