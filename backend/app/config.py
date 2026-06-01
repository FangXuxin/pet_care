import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./data/pet_care.db"
    SECRET_KEY: str = "change-this-in-production-please-use-a-secure-key"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_DAYS: int = 7
    DEFAULT_ADMIN_PHONE: str = "13800000000"
    DEFAULT_ADMIN_PASSWORD: str = "admin123"
    CORS_ORIGINS: str = "*"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()
