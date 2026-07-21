"""SQLAlchemy model for flashcard records."""

from sqlalchemy import Column, Integer, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.session import Base


class Card(Base):
    """Question-and-answer card belonging to a deck."""

    # The table name is used when SQLAlchemy creates queries and tables.
    __tablename__ = "cards"

    id = Column(Integer, primary_key=True, index=True)
    # The database enforces that every card belongs to an existing deck.
    deck_id = Column(
        Integer, ForeignKey("decks.id", ondelete="CASCADE"), nullable=False
    )
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Python-side counterpart to Deck.cards.
    deck = relationship("Deck", back_populates="cards")
