"""Pydantic request and response schemas for decks, cards, and stats."""

from pydantic import BaseModel, ConfigDict, PositiveInt
from typing import Optional, List
from datetime import date, datetime


class CardBase(BaseModel):
    """Shared card fields accepted from and returned to clients."""

    question: str
    answer: str


class CardCreate(CardBase):
    """Request payload for creating a card."""

    pass


class CardUpdate(CardBase):
    """Request payload for replacing a card's editable fields."""

    pass


class CardResponse(CardBase):
    """API response body for a persisted card."""

    id: int
    deck_id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DeckBase(BaseModel):
    """Shared deck fields accepted from and returned to clients."""

    name: str
    description: Optional[str] = None


class DeckCreate(DeckBase):
    """Request payload for creating a deck."""

    pass


class DeckUpdate(DeckBase):
    """Request payload for replacing a deck's editable fields."""

    pass


class DeckResponse(DeckBase):
    """API response body for a deck with nested cards."""

    id: int
    created_at: datetime
    updated_at: datetime
    cards: List[CardResponse] = []

    model_config = ConfigDict(from_attributes=True)


class DeckSummary(DeckBase):
    """Compact deck response used for deck listings."""

    id: int
    card_count: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class StudySessionCreate(BaseModel):
    """Request payload for recording a completed study session."""

    cards_reviewed: PositiveInt


class StudySessionResponse(BaseModel):
    """API response body for a completed study session."""

    id: int
    deck_id: int
    cards_reviewed: int
    reviewed_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ActivityWeek(BaseModel):
    """Weekly review activity bucket for the dashboard heatmap."""

    # Date is the Monday start date for this weekly activity bucket.
    date: date
    cards_reviewed: int


class DashboardStats(BaseModel):
    """Dashboard totals, current streak, and recent activity."""

    deck_count: int
    card_count: int
    current_streak: int
    activity: List[ActivityWeek]
