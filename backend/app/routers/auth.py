from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.user import Token, UserRegister, UserResponse
from app.services.auth import (
    authenticate_user,
    create_access_token,
    register_user,
)

router = APIRouter(
    prefix="/auth",
    tags=["Auth"],
)

DB_DEPENDENCY = Depends(get_db)


@router.post("/register", response_model=UserResponse, status_code=201)
def register(
    data: UserRegister,
    db: Session = DB_DEPENDENCY,
):
    return register_user(db, data)


@router.post("/login", response_model=Token)
def login(
    form: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: Session = DB_DEPENDENCY,
):
    user = authenticate_user(db, form.username, form.password)
    return Token(access_token=create_access_token(user))


@router.get("/me", response_model=UserResponse)
def me(current_user: Annotated[User, Depends(get_current_user)]):
    return current_user
