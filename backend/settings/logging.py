# from __future__ import annotations

import logging
from logging.config import dictConfig
import os
from datetime import datetime

from .config import settings


def configure_logging() -> None:
    """Configure project-wide logging with consistent formatting."""

    # Ensure logs directory exists
    os.makedirs("logs", exist_ok=True)

    # Log file name based on date
    log_file = f"logs/app-{datetime.now().strftime('%Y-%m-%d')}.log"

    dictConfig(
        {
            "version": 1,
            "disable_existing_loggers": False,
            "formatters": {
                "default": {
                    "format": "[%(asctime)s] %(levelname)s in %(name)s: %(message)s",
                },
            },
            "handlers": {
                "console": {
                    "class": "logging.StreamHandler",
                    "formatter": "default",
                },
                "file": {
                    "class": "logging.FileHandler",
                    "filename": log_file,
                    "formatter": "default",
                    "encoding": "utf-8",
                },
            },
            "root": {
                "level": settings.log_level.upper(),
                "handlers": ["console", "file"],
            },
        }
    )

    logging.getLogger(__name__).debug(
        "Logging initialized at %s (file: %s)",
        settings.log_level,
        log_file,
    )
