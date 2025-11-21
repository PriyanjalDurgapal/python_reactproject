from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from db import get_db
from dependencies import get_current_user, get_optional_user
from models import User
from schemas import PostCreate, PostListResponse, PostRead, PostUpdate, StarActionResponse
from services import posts as posts_service

router = APIRouter(prefix="/posts", tags=["posts"])
logger = logging.getLogger(__name__)


@router.get("", response_model=PostListResponse)
def list_posts(
    search: str | None = None,
    visibility: str = Query(
        "all", pattern="^(all|public|private|mine)$", description="Filter by visibility"
    ),
    starred_only: bool = False,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    try:
        posts, starred_ids = posts_service.list_posts(
            db,
            current_user,
            search=search,
            visibility=visibility,
            starred_only=starred_only,
        )
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("list_posts failed for user %s", getattr(current_user, "id", None))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load posts right now.",
        ) from exc
    serialized = posts_service.serialize_posts(posts, starred_ids)
    return PostListResponse(items=serialized, total=len(serialized))


@router.get("/{post_id}", response_model=PostRead)
def get_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    try:
        post, starred_ids = posts_service.get_post(db, post_id, current_user)
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("get_post failed for post %s", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load post right now.",
        ) from exc
    return posts_service.serialize_posts([post], starred_ids)[0]


@router.post("", response_model=PostRead, status_code=status.HTTP_201_CREATED)
def create_post(
    payload: PostCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        post = posts_service.create_post(db, payload, current_user)
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("create_post failed for user %s", current_user.id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create post right now.",
        ) from exc
    return posts_service.serialize_posts([post], set())[0]


@router.patch("/{post_id}", response_model=PostRead)
def update_post(
    post_id: int,
    payload: PostUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        post, starred_ids = posts_service.update_post(db, post_id, payload, current_user)
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("update_post failed for post %s", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update post right now.",
        ) from exc
    return posts_service.serialize_posts([post], starred_ids)[0]


@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        posts_service.delete_post(db, post_id, current_user)
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("delete_post failed for post %s", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete post right now.",
        ) from exc
    return


@router.post("/{post_id}/star", response_model=StarActionResponse)
def star_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        post, starred = posts_service.star_post(db, post_id, current_user)
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("star_post failed for post %s", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to star post right now.",
        ) from exc
    starred_ids = {post.id} if starred else set()
    serialized = posts_service.serialize_posts([post], starred_ids)
    return StarActionResponse(post=serialized[0], starred=starred)


@router.delete("/{post_id}/star", response_model=StarActionResponse)
def unstar_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        post, starred = posts_service.unstar_post(db, post_id, current_user)
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("unstar_post failed for post %s", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to unstar post right now.",
        ) from exc
    starred_ids = {post.id} if starred else set()
    serialized = posts_service.serialize_posts([post], starred_ids)
    return StarActionResponse(post=serialized[0], starred=starred)
