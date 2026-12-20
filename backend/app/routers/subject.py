from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.subject import SubjectResponse
from app.services.subject import get_subjects

router = APIRouter(
    prefix="/subjects",
    tags=["Subjects"],
)

DB_DEPENDENCY = Depends(get_db)
SEMESTER_QUERY = Query(..., ge=1, le=8)


@router.get("", response_model=list[SubjectResponse])
def list_subjects(
    scheme_id: int,
    branch_id: int,
    semester: int = SEMESTER_QUERY,
    db: Session = DB_DEPENDENCY,
):
    return get_subjects(
        db,
        scheme_id,
        branch_id,
        semester,
    )
