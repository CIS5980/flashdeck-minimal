"""SQLAlchemy model for study decks."""

from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.session import Base


class Deck(Base):
    """Collection of cards and review sessions."""

    # The table name is used when SQLAlchemy creates queries and tables.
    __tablename__ = "decks"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships expose child rows as attributes and cascade deck deletion.
    cards = relationship("Card", back_populates="deck", cascade="all, delete-orphan")
    study_sessions = relationship(
        "StudySession",
        back_populates="deck",
        cascade="all, delete-orphan",
    )
