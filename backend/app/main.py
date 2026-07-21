"""FastAPI application entry point for Flash Deck."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.api_v1 import api_router
from app.db.session import engine, Base

# Create any registered SQLAlchemy tables that do not already exist.
Base.metadata.create_all(bind=engine)

# This is the top-level ASGI app served by Uvicorn.
app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
)

# Allow browser-based frontends from configured origins to call this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount all version-1 API routes under the configured prefix, usually /api/v1.
app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/health")
def health_check():
    """Return a simple service health response."""
    return {"status": "healthy"}
