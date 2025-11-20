from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class PostOwner(BaseModel):
    id: int
    full_name: str
    email: EmailStr

    class Config:
        from_attributes = True


class PostBase(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    content: str = Field(min_length=1)
    is_private: bool = False


class PostCreate(PostBase):
    pass


class PostUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=3, max_length=255)
    content: Optional[str] = Field(default=None, min_length=1)
    is_private: Optional[bool] = None


class PostRead(PostBase):
    id: int
    owner_id: int
    owner: PostOwner
    star_count: int
    created_at: datetime
    updated_at: datetime | None
    is_starred: bool = False

    class Config:
        from_attributes = True


class PostListResponse(BaseModel):
    items: list[PostRead]
    total: int


class StarActionResponse(BaseModel):
    post: PostRead
    starred: bool
