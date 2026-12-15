from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.module import ModuleResponse
from app.services.module import get_modules

router = APIRouter(
    prefix="/get_modules",
    tags=["get_modules"],
)

DB_DEPENDENCY = Depends(get_db)


@router.get("", response_model=list[ModuleResponse])
def list_modules(
    subject_id: int,
    db: Session = DB_DEPENDENCY):
    return get_modules(db , subject_id)