from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from db import get_db
from dependencies import get_current_user
from models import PostStar, User
from schemas import ProfileResponse, UserUpdate

router = APIRouter(prefix="/profile", tags=["profile"])
logger = logging.getLogger(__name__)


@router.get("/me", response_model=ProfileResponse)
def read_profile(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        starred_rows = (
            db.query(PostStar.post_id)
            .filter(PostStar.user_id == current_user.id)
            .all()
        )
    except SQLAlchemyError as exc:
        logger.exception("Failed to load profile for user %s", current_user.id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load profile right now.",
        ) from exc
    starred_ids = [post_id for (post_id,) in starred_rows]
    return ProfileResponse(user=current_user, starred_post_ids=starred_ids)


@router.patch("/me", response_model=ProfileResponse)
def update_profile(
    payload: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        if payload.full_name is not None:
            current_user.full_name = payload.full_name
        if payload.bio is not None:
            current_user.bio = payload.bio
        db.add(current_user)
        db.commit()
        db.refresh(current_user)
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Failed to update profile for user %s", current_user.id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update profile right now.",
        ) from exc
    return read_profile(current_user=current_user, db=db)
