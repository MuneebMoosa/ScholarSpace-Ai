from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.module import Module


def get_modules(
    db: Session,
    subject_id: int,
) -> list[Module]:

    stmt = (
        select(Module)
        .where(Module.subject_id == subject_id)
        .order_by(Module.number)
    )

    return list(db.scalars(stmt).all())