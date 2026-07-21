"""SQLAlchemy model for completed review sessions."""

from sqlalchemy import Column, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.session import Base


class StudySession(Base):
    """Recorded completion of a deck review session."""

    # The table name is used when SQLAlchemy creates queries and tables.
    __tablename__ = "study_sessions"

    id = Column(Integer, primary_key=True, index=True)
    # The database enforces that every session belongs to an existing deck.
    deck_id = Column(
        Integer, ForeignKey("decks.id", ondelete="CASCADE"), nullable=False
    )
    cards_reviewed = Column(Integer, nullable=False)
    reviewed_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Python-side counterpart to Deck.study_sessions.
    deck = relationship("Deck", back_populates="study_sessions")
