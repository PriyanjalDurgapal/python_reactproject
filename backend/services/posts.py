from __future__ import annotations

import logging
from typing import Iterable, List, Set, Tuple

from fastapi import HTTPException, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, joinedload
from sqlalchemy.exc import SQLAlchemyError

from models import Post, PostStar, User
from schemas import PostCreate, PostRead, PostUpdate

logger = logging.getLogger(__name__)


def _load_post_with_owner(db: Session, post_id: int) -> Post | None:
    try:
        return (
            db.query(Post)
            .options(joinedload(Post.owner))
            .filter(Post.id == post_id)
            .first()
        )
    except SQLAlchemyError as exc:
        logger.exception("Failed to load post %s", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load post right now.",
        ) from exc


def _ensure_can_view(post: Post, user: User | None) -> None:
    if post.is_private and (not user or post.owner_id != user.id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed")


def _ensure_owner(post: Post, user: User) -> None:
    if post.owner_id != user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed")


def _collect_starred_ids(db: Session, user: User | None) -> Set[int]:
    if not user:
        return set()
    try:
        return {
            post_id
            for (post_id,) in db.query(PostStar.post_id)
            .filter(PostStar.user_id == user.id)
            .all()
        }
    except SQLAlchemyError as exc:
        logger.exception("Failed to load starred ids for user %s", user.id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load starred posts right now.",
        ) from exc


def list_posts(
    db: Session,
    current_user: User | None,
    *,
    search: str | None,
    visibility: str,
    starred_only: bool,
) -> Tuple[List[Post], Set[int]]:
    try:
        query = db.query(Post).options(joinedload(Post.owner))

        if current_user is None:
            query = query.filter(Post.is_private.is_(False))
        else:
            if visibility == "public":
                query = query.filter(Post.is_private.is_(False))
            elif visibility == "private":
                query = query.filter(
                    Post.is_private.is_(True), Post.owner_id == current_user.id
                )
            elif visibility == "mine":
                query = query.filter(Post.owner_id == current_user.id)
            else:
                query = query.filter(
                    or_(Post.is_private.is_(False), Post.owner_id == current_user.id)
                )

        if search:
            text = f"%{search.lower()}%"
            query = query.filter(
                func.lower(Post.title).like(text) | func.lower(Post.content).like(text)
            )

        if starred_only:
            if not current_user:
                return [], set()
            query = query.join(PostStar).filter(PostStar.user_id == current_user.id)

        posts = query.order_by(Post.created_at.desc()).all()
        starred_ids = _collect_starred_ids(db, current_user)
        return posts, starred_ids
    except HTTPException:
        raise
    except SQLAlchemyError as exc:
        logger.exception("Failed to list posts for user %s", getattr(current_user, "id", None))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load posts right now.",
        ) from exc


def get_post(
    db: Session, post_id: int, current_user: User | None
) -> Tuple[Post, Set[int]]:
    post = _load_post_with_owner(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    _ensure_can_view(post, current_user)
    starred_ids = _collect_starred_ids(db, current_user)
    return post, starred_ids


def create_post(db: Session, payload: PostCreate, owner: User) -> Post:
    try:
        post = Post(
            title=payload.title,
            content=payload.content,
            is_private=payload.is_private,
            owner_id=owner.id,
        )
        db.add(post)
        db.commit()
        db.refresh(post)
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Failed to create post for user %s", owner.id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create post right now.",
        ) from exc
    saved = _load_post_with_owner(db, post.id)
    if not saved:
        logger.error("Post %s missing after creation", post.id)
        raise HTTPException(status_code=500, detail="Failed to create post")
    return saved


def update_post(
    db: Session, post_id: int, payload: PostUpdate, current_user: User
) -> Tuple[Post, Set[int]]:
    post = _load_post_with_owner(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    _ensure_owner(post, current_user)
    try:
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(post, field, value)
        db.add(post)
        db.commit()
        db.refresh(post)

        starred_ids = (
            {post.id}
            if db.query(PostStar)
            .filter(PostStar.post_id == post_id, PostStar.user_id == current_user.id)
            .first()
            else set()
        )
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Failed to update post %s", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update post right now.",
        ) from exc
    return post, starred_ids


def delete_post(db: Session, post_id: int, current_user: User) -> None:
    try:
        post = db.query(Post).filter(Post.id == post_id).first()
    except SQLAlchemyError as exc:
        logger.exception("Failed to load post %s for delete", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete post right now.",
        ) from exc
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    _ensure_owner(post, current_user)
    try:
        db.delete(post)
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Failed to delete post %s", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete post right now.",
        ) from exc


def star_post(db: Session, post_id: int, current_user: User) -> Tuple[Post, bool]:
    post = _load_post_with_owner(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    _ensure_can_view(post, current_user)
    try:
        existing = (
            db.query(PostStar)
            .filter(PostStar.post_id == post_id, PostStar.user_id == current_user.id)
            .first()
        )
    except SQLAlchemyError as exc:
        logger.exception("Failed to check existing star for post %s", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to star post right now.",
        ) from exc
    if existing:
        return post, True
    try:
        star = PostStar(user_id=current_user.id, post_id=post_id)
        post.star_count += 1
        db.add_all([star, post])
        db.commit()
        db.refresh(post)
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Failed to star post %s", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to star post right now.",
        ) from exc
    return post, True


def unstar_post(db: Session, post_id: int, current_user: User) -> Tuple[Post, bool]:
    post = _load_post_with_owner(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    _ensure_can_view(post, current_user)
    try:
        existing = (
            db.query(PostStar)
            .filter(PostStar.post_id == post_id, PostStar.user_id == current_user.id)
            .first()
        )
    except SQLAlchemyError as exc:
        logger.exception("Failed to check star before unstar for post %s", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to unstar post right now.",
        ) from exc
    if not existing:
        return post, False
    try:
        post.star_count = max(0, post.star_count - 1)
        db.delete(existing)
        db.add(post)
        db.commit()
        db.refresh(post)
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Failed to unstar post %s", post_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to unstar post right now.",
        ) from exc
    return post, False


def serialize_posts(posts: Iterable[Post], starred_ids: Set[int]):
    serialized: List[PostRead] = []
    for post in posts:
        serialized.append(
            PostRead.model_validate(
                post, from_attributes=True
            ).model_copy(update={"is_starred": post.id in starred_ids})
        )
    return serialized
