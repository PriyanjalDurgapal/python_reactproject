from __future__ import annotations

import logging
from logging.config import dictConfig

from .config import settings


def configure_logging() -> None:
    """Configure project-wide logging with consistent formatting."""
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
            },
            "root": {
                "level": settings.log_level.upper(),
                "handlers": ["console"],
            },
        }
    )
    logging.getLogger(__name__).debug("Logging initialized at %s", settings.log_level)
