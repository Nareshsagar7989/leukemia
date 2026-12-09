from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Application settings loaded from backend/.env."""

    APP_NAME: str = "Lukemia Backend API"
    APP_ENV: str = "development"
    DEBUG: bool = True

    MONGO_URI: str = ""
    DB_NAME: str = "lukemia_db"

    JWT_SECRET: str = ""
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("MONGO_URI", "DB_NAME", "JWT_SECRET", "JWT_ALGORITHM", mode="before")
    @classmethod
    def _strip_strings(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip()
        return value

    @property
    def mongo_uri(self) -> str:
        """Return validated MongoDB connection URI."""
        if not self.MONGO_URI:
            raise ValueError("MONGO_URI is missing. Set MONGO_URI in backend/.env.")
        if "<db_username>" in self.MONGO_URI or "<db_password>" in self.MONGO_URI:
            raise ValueError(
                "MONGO_URI still contains placeholder credentials in backend/.env."
            )
        return self.MONGO_URI


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
