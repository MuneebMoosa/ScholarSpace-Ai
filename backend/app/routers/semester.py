from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.services.semester import get_semesters

router = APIRouter(
    prefix="/semesters",
    tags=["Semesters"],
)

DB_DEPENDENCY = Depends(get_db)


@router.get("", response_model=list[int])
def list_semesters(
    scheme_id: int,
    branch_id: int,
    db: Session = DB_DEPENDENCY,
):
    return get_semesters(db, scheme_id, branch_id)
