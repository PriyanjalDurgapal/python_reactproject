from __future__ import annotations

import argparse
import logging
import sys

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from db import Base, engine
from routers import auth, posts, profile
from seed import seed_sample_data
from settings import configure_logging, settings

configure_logging()
logger = logging.getLogger(__name__)

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok"}


app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(posts.router)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request, exc: RequestValidationError
):
    logger.warning(
        "Validation error on %s %s: %s",
        request.method,
        request.url.path,
        exc.errors(),
    )
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": exc.errors()},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception(
        "Unhandled error on %s %s",
        request.method,
        request.url.path,
    )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error"},
    )


def _parse_args():
    parser = argparse.ArgumentParser(description="Publish backend utilities")
    seed_group = parser.add_mutually_exclusive_group()
    seed_group.add_argument(
        "--seed",
        action="store_true",
        help="Populate the database with demo data before starting the dev server",
    )
    seed_group.add_argument(
        "--seed-only",
        action="store_true",
        help="Populate the database with demo data and exit",
    )
    parser.add_argument(
        "--host",
        default="127.0.0.1",
        help="Host to bind when launching the development server (default: 127.0.0.1)",
    )
    parser.add_argument(
        "--port", type=int, default=8000, help="Port for the development server"
    )
    parser.add_argument(
        "--reload",
        action="store_true",
        help="Enable autoreload when launching via this script",
    )
    return parser.parse_args()


if __name__ == "__main__":
    args = _parse_args()
    if args.seed or args.seed_only:
        seed_sample_data()
        print("Seed data inserted successfully.")
        if args.seed_only:
            sys.exit(0)

    try:
        import uvicorn

        uvicorn.run(
            "main:app",
            host=args.host,
            port=args.port,
            reload=args.reload,
        )
    except ImportError as exc:
        raise SystemExit(
            "Uvicorn is required to serve the API. Install it via `pip install uvicorn`."
        ) from exc
