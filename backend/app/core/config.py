from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables or .env."""

    APP_NAME: str = "Cogniva AI API"
    APP_VERSION: str = "0.1.0"
    APP_ENV: str = "development"
    API_V1_PREFIX: str = "/api/v1"

    # Security defaults are strictly for local dev; override via .env in production.
    JWT_SECRET_KEY: str = "dev-only-change-before-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8081",
    ]

    MAX_UPLOAD_MB: int = 25
    STORAGE_DIR: str = str(Path(__file__).resolve().parents[3] / "storage")
    DATABASE_URL: str = (
        f"sqlite:///{(Path(__file__).resolve().parents[2] / 'cogniva_local.db').as_posix()}"
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
