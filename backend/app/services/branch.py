from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.branch import Branch


def get_branches(db: Session):
    stmt = select(Branch).order_by(Branch.name)
    return db.scalars(stmt).all()
