from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.curriculum import Curriculum
from app.models.subject import Subject


def get_subjects(
    db: Session,
    scheme_id: int,
    branch_id: int,
    semester: int,
) -> list[Subject]:

    stmt = (
        select(Subject)
        .join(Curriculum, Subject.id == Curriculum.subject_id)
        .where(
            Subject.scheme_id == scheme_id,
            Curriculum.branch_id == branch_id,
            Curriculum.semester == semester,
        )
        .order_by(Subject.code)
    )

    return list(db.scalars(stmt).all())
