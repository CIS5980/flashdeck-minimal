"""Versioned API router assembly for Flash Deck."""

from fastapi import APIRouter
from app.api.routes import decks

# Collect version-1 route groups before main.py mounts them under /api/v1.
api_router = APIRouter()
api_router.include_router(decks.router, tags=["decks"])
