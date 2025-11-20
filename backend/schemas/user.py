from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class UserBase(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=255)
    bio: str | None = ""


class UserCreate(UserBase):
    password: str = Field(min_length=6, max_length=128)


class UserUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=255)
    bio: str | None = Field(default=None, max_length=2000)


class UserRead(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class ProfileResponse(BaseModel):
    user: UserRead
    starred_post_ids: list[int]
