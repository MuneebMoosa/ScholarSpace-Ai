from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.scheme import Scheme


def get_schemes(db: Session) -> list[Scheme]:
    stmt = select(Scheme).order_by(Scheme.year)

    return db.scalars(stmt).all()
