from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    database_url: str = "postgresql://library:library_pass@localhost:5432/library_db"
    app_title: str = "Neighborhood Library Service"
    app_version: str = "1.0.0"

    class Config:
        env_file = ".env"


@lru_cache
def get_settings() -> Settings:
    return Settings()
