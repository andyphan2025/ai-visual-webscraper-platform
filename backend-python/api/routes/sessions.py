from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import Any, List

from core.db import get_session
from core.security import get_current_user_token
from models.domain import Session as ScraperSession, SessionCreate, SessionRead

router = APIRouter()

@router.post("/", response_model=SessionRead, status_code=status.HTTP_201_CREATED)
def create_session(
    session_in: SessionCreate,
    db: Session = Depends(get_session),
    token_data: dict = Depends(get_current_user_token),
) -> Any:
    new_session = ScraperSession(
        target_url=session_in.target_url,
        prompt=session_in.prompt or "",
        userId=token_data["userId"],
        status="pending",
    )
    db.add(new_session)
    db.commit()
    db.refresh(new_session)
    print(f"[Coordinator] Session {new_session.id} created. Waiting for worker...")
    return new_session

@router.get("/", response_model=List[SessionRead])
def read_sessions(
    db: Session = Depends(get_session),
    token_data: dict = Depends(get_current_user_token),
) -> Any:
    sessions = db.exec(
        select(ScraperSession)
        .where(ScraperSession.userId == token_data["userId"])
        .order_by(ScraperSession.created_at.desc())
    ).all()
    return sessions

@router.get("/{id}", response_model=SessionRead)
def read_session(
    id: str,
    db: Session = Depends(get_session),
    token_data: dict = Depends(get_current_user_token),
) -> Any:
    session = db.get(ScraperSession, id)
    if not session or session.userId != token_data["userId"]:
        raise HTTPException(status_code=404, detail="Session not found")
    return session

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_session(
    id: str,
    db: Session = Depends(get_session),
    token_data: dict = Depends(get_current_user_token),
) -> None:
    session = db.get(ScraperSession, id)
    if not session or session.userId != token_data["userId"]:
        raise HTTPException(status_code=404, detail="Session not found")
    db.delete(session)
    db.commit()
    return None
