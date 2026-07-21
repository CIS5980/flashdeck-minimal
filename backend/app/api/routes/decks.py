"""Deck, card, dashboard, and study-session API routes."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date, datetime, timedelta, timezone
from app.db.session import get_db
from app.models import Deck, Card, StudySession
from app.schemas import (
    DeckCreate,
    DeckUpdate,
    DeckResponse,
    DeckSummary,
    StudySessionCreate,
    StudySessionResponse,
    DashboardStats,
    CardCreate,
    CardUpdate,
    CardResponse,
)

router = APIRouter()


# -----------------------------------------------------------------------------
# Dashboard helpers
# -----------------------------------------------------------------------------
RECENT_ACTIVITY_WEEK_COUNT = 52


def today_utc() -> date:
    """Return the current UTC calendar date."""
    return datetime.now(timezone.utc).date()


def week_start_for(activity_date: date) -> date:
    """Return the Monday start date for an activity date."""
    return activity_date - timedelta(days=activity_date.weekday())


def recent_activity_week_starts(today: date) -> list[date]:
    """Return dashboard week starts ending with today's week, oldest first."""
    current_week_start = week_start_for(today)
    first_week_start = current_week_start - timedelta(
        weeks=RECENT_ACTIVITY_WEEK_COUNT - 1,
    )
    return [
        first_week_start + timedelta(weeks=offset)
        for offset in range(RECENT_ACTIVITY_WEEK_COUNT)
    ]


def calculate_current_streak(activity_dates: set[date]) -> int:
    """Return consecutive active days ending today or yesterday."""
    today = today_utc()
    if today in activity_dates:
        current_day = today
    elif today - timedelta(days=1) in activity_dates:
        current_day = today - timedelta(days=1)
    else:
        return 0

    streak = 0
    while current_day in activity_dates:
        streak += 1
        current_day -= timedelta(days=1)
    return streak


# -----------------------------------------------------------------------------
# Dashboard routes
# -----------------------------------------------------------------------------
@router.get("/dashboard/stats", response_model=DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)):
    """Return dashboard totals, streak, and weekly review activity."""
    decks = db.query(Deck).all()
    deck_count = len(decks)
    card_count = sum(len(deck.cards) for deck in decks)

    week_starts = recent_activity_week_starts(today_utc())
    start_datetime = datetime.combine(week_starts[0], datetime.min.time())

    # The heatmap only needs sessions from the displayed window.
    session_rows = (
        db.query(StudySession.reviewed_at, StudySession.cards_reviewed)
        .filter(StudySession.reviewed_at >= start_datetime)
        .all()
    )
    cards_by_week = {}
    for reviewed_at, cards_reviewed in session_rows:
        activity_week = week_start_for(reviewed_at.date())
        cards_by_week[activity_week] = (
            cards_by_week.get(activity_week, 0) + cards_reviewed
        )

    # Streaks are daily, even though the heatmap is weekly.
    streak_rows = db.query(StudySession.reviewed_at).all()
    activity_dates = {reviewed_at.date() for (reviewed_at,) in streak_rows}

    return {
        "deck_count": deck_count,
        "card_count": card_count,
        "current_streak": calculate_current_streak(activity_dates),
        "activity": [
            {
                "date": activity_week,
                "cards_reviewed": cards_by_week.get(activity_week, 0),
            }
            for activity_week in week_starts
        ],
    }


# -----------------------------------------------------------------------------
# Deck routes
# -----------------------------------------------------------------------------
@router.post("/decks", response_model=DeckResponse, status_code=201)
def create_deck(deck: DeckCreate, db: Session = Depends(get_db)):
    """Create a deck."""
    db_deck = Deck(**deck.model_dump())
    db.add(db_deck)
    db.commit()
    db.refresh(db_deck)
    return db_deck


@router.get("/decks", response_model=List[DeckSummary])
def list_decks(db: Session = Depends(get_db)):
    """List all decks with card counts."""
    decks = db.query(Deck).all()
    result = []
    for deck in decks:
        deck_dict = {
            "id": deck.id,
            "name": deck.name,
            "description": deck.description,
            "card_count": len(deck.cards),
            "created_at": deck.created_at,
            "updated_at": deck.updated_at,
        }
        result.append(deck_dict)
    return result


@router.get("/decks/{deck_id}", response_model=DeckResponse)
def get_deck(deck_id: int, db: Session = Depends(get_db)):
    """Return a deck and its cards by id."""
    if deck := db.query(Deck).filter(Deck.id == deck_id).first():
        return deck
    else:
        raise HTTPException(status_code=404, detail="Deck not found")


@router.put("/decks/{deck_id}", response_model=DeckResponse)
def update_deck(deck_id: int, deck_update: DeckUpdate, db: Session = Depends(get_db)):
    """Update a deck's editable fields."""
    db_deck = db.query(Deck).filter(Deck.id == deck_id).first()
    if not db_deck:
        raise HTTPException(status_code=404, detail="Deck not found")

    for key, value in deck_update.model_dump().items():
        setattr(db_deck, key, value)

    db.commit()
    db.refresh(db_deck)
    return db_deck


@router.delete("/decks/{deck_id}", status_code=204)
def delete_deck(deck_id: int, db: Session = Depends(get_db)):
    """Delete a deck and its related cards and study sessions."""
    db_deck = db.query(Deck).filter(Deck.id == deck_id).first()
    if not db_deck:
        raise HTTPException(status_code=404, detail="Deck not found")

    db.delete(db_deck)
    db.commit()
    return None


# -----------------------------------------------------------------------------
# Study session routes
# -----------------------------------------------------------------------------
@router.post(
    "/decks/{deck_id}/study-sessions",
    response_model=StudySessionResponse,
    status_code=201,
)
def create_study_session(
    deck_id: int,
    study_session: StudySessionCreate,
    db: Session = Depends(get_db),
):
    """Record a completed review session for a deck."""
    deck = db.query(Deck).filter(Deck.id == deck_id).first()
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")

    db_session = StudySession(
        deck_id=deck_id,
        cards_reviewed=study_session.cards_reviewed,
    )
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    return db_session


# -----------------------------------------------------------------------------
# Card routes
# -----------------------------------------------------------------------------
@router.post("/decks/{deck_id}/cards", response_model=CardResponse, status_code=201)
def create_card(deck_id: int, card: CardCreate, db: Session = Depends(get_db)):
    """Create a card in a deck."""
    deck = db.query(Deck).filter(Deck.id == deck_id).first()
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")

    db_card = Card(**card.model_dump(), deck_id=deck_id)
    db.add(db_card)
    db.commit()
    db.refresh(db_card)
    return db_card


@router.get("/cards/{card_id}", response_model=CardResponse)
def get_card(card_id: int, db: Session = Depends(get_db)):
    """Return a card by id."""
    if card := db.query(Card).filter(Card.id == card_id).first():
        return card
    else:
        raise HTTPException(status_code=404, detail="Card not found")


@router.put("/cards/{card_id}", response_model=CardResponse)
def update_card(card_id: int, card_update: CardUpdate, db: Session = Depends(get_db)):
    """Update a card's question and answer."""
    db_card = db.query(Card).filter(Card.id == card_id).first()
    if not db_card:
        raise HTTPException(status_code=404, detail="Card not found")

    for key, value in card_update.model_dump().items():
        setattr(db_card, key, value)

    db.commit()
    db.refresh(db_card)
    return db_card


@router.delete("/cards/{card_id}", status_code=204)
def delete_card(card_id: int, db: Session = Depends(get_db)):
    """Delete a card."""
    db_card = db.query(Card).filter(Card.id == card_id).first()
    if not db_card:
        raise HTTPException(status_code=404, detail="Card not found")

    db.delete(db_card)
    db.commit()
    return None
