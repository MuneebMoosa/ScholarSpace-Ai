from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "ScholarSpace AI"
    APP_ENV: str = "development"

    DATABASE_URL: str

    CORS_ORIGINS: list[str] = ["http://localhost:5173"]

    MAX_UPLOAD_SIZE_MB: int = 20

    model_config = SettingsConfigDict(extra="ignore")


settings = Settings()
