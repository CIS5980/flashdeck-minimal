"""Application settings loaded from defaults and environment variables."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration for the Flash Deck backend.

    Pydantic fills these fields from environment variables or a local .env file
    before falling back to the defaults below.
    """

    # Defaults work for local Docker Compose and can be overridden by env vars or .env.
    # URL format: postgresql://<username>:<password>@<host>:<port>/<database_name>
    DATABASE_URL: str = (
        "postgresql://flashdeck_user:flashdeck_password@localhost:5432/flashdeck"
    )
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Flash Deck"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"

    @property
    def cors_origins(self) -> list[str]:
        """Return configured CORS origins as a stripped list."""
        return [
            origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()
        ]

    # Pydantic reads this metadata when Settings() is instantiated.
    model_config = SettingsConfigDict(case_sensitive=True, env_file=".env")


settings = Settings()
