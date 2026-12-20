from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.scheme import SchemeResponse
from app.services.scheme import get_schemes

router = APIRouter(
    prefix="/schemes",
    tags=["Schemes"],
)

DB_DEPENDENCY = Depends(get_db)


@router.get("", response_model=list[SchemeResponse])
def list_schemes(db: Session = DB_DEPENDENCY):
    return get_schemes(db)
