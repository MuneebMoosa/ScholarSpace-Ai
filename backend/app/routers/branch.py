from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.branch import BranchResponse
from app.services.branch import get_branches

router = APIRouter(
  prefix= "/branches",
  tags=["branches"]
)

DB_DEPENDENCY = Depends(get_db)


@router.get("", response_model=list[BranchResponse])
def list_branches(db: Session = DB_DEPENDENCY):
    return get_branches(db)