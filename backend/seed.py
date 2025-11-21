from __future__ import annotations

from typing import List

from sqlalchemy.orm import Session

from db import SessionLocal
from models import Post, User
from security import get_password_hash

DEMO_USER_EMAIL = "demo@publish.app"
DEMO_USER_PASSWORD = "Pass123!"


def _get_or_create_demo_user(db: Session) -> User:
    user = db.query(User).filter(User.email == DEMO_USER_EMAIL).first()
    if user:
        return user

    user = User(
        email=DEMO_USER_EMAIL,
        full_name="Demo Publisher",
        bio="Keeping spicy takes + half-baked ideas in one feed.",
        hashed_password=get_password_hash(DEMO_USER_PASSWORD),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def _existing_titles(db: Session, owner_id: int) -> set[str]:
    return {title for (title,) in db.query(Post.title).filter(Post.owner_id == owner_id)}


def seed_sample_data() -> None:
    """Populate the database with a demo user and sample posts."""
    db = SessionLocal()
    try:
        demo_user = _get_or_create_demo_user(db)
        existing_titles = _existing_titles(db, demo_user.id)

        posts: List[Post] = []
        samples = [
            {
                "title": "First sip, first post",
                "content": "Espresso count: 2. Thoughts typed before caffeine kicks in still count as thoughts.",
                "is_private": False,
            },
            {
                "title": "Secret draft stash",
                "content": "Ideas for the weekend meme drop. Keeping these private so the punchline stays fresh.",
                "is_private": True,
            },
            {
                "title": "Shout-out Thursday",
                "content": "Tagging friends who actually laugh at my 2am shower thoughts. You're the real MVPs.",
                "is_private": False,
            },
            {
                "title": "Hot take queue",
                "content": "Scheduling posts so the timeline gets one spicy take per hour. Balanced diet.",
                "is_private": False,
            },
        ]

        for sample in samples:
            if sample["title"] in existing_titles:
                continue
            post = Post(owner_id=demo_user.id, **sample)
            posts.append(post)

        if posts:
            db.add_all(posts)
            db.commit()
    finally:
        db.close()
