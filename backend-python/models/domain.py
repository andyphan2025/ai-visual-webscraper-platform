from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List
from datetime import datetime, timezone
import uuid

class UserBase(SQLModel):
    email: str = Field(unique=True, index=True)

class User(UserBase, table=True):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    password_hash: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    sessions: List["Session"] = Relationship(back_populates="user")

class UserRead(UserBase):
    id: str
    created_at: datetime

class UserCreate(UserBase):
    password: str

class SessionBase(SQLModel):
    target_url: str
    prompt: str = ""
    status: str = "pending"

class Session(SessionBase, table=True):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    userId: str = Field(foreign_key="user.id")
    
    user: User = Relationship(back_populates="sessions")

class SessionRead(SessionBase):
    id: str
    created_at: datetime
    userId: str

class SessionCreate(SQLModel):
    target_url: str
    prompt: Optional[str] = ""
