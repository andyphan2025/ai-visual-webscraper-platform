from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from pydantic import BaseModel
from typing import Any

from core.db import get_session
from core.security import get_password_hash, verify_password, get_current_user_token
from models.domain import User, UserCreate, UserRead

router = APIRouter()

@router.post("/", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_user(user_in: UserCreate, db: Session = Depends(get_session)) -> Any:
    existing = db.exec(select(User).where(User.email == user_in.email)).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="User already exists")

    new_user = User(email=user_in.email, password_hash=get_password_hash(user_in.password))
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.get("/me", response_model=UserRead)
def read_user_me(
    db: Session = Depends(get_session),
    token_data: dict = Depends(get_current_user_token),
) -> Any:
    user = db.exec(select(User).where(User.id == token_data["userId"])).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

class PasswordUpdate(BaseModel):
    old_password: str
    new_password: str

@router.patch("/password", status_code=status.HTTP_204_NO_CONTENT)
def update_password(
    data: PasswordUpdate,
    db: Session = Depends(get_session),
    token_data: dict = Depends(get_current_user_token),
) -> None:
    user = db.exec(select(User).where(User.id == token_data["userId"])).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not verify_password(data.old_password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid old password")

    user.password_hash = get_password_hash(data.new_password)
    db.add(user)
    db.commit()
    return None
