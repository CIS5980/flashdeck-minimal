"""SQLAlchemy engine, declarative base, and request-scoped session helper."""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

# Shared connection machinery SQLAlchemy uses to talk to Postgres.
engine = create_engine(settings.DATABASE_URL)

# Factory for short-lived database sessions used by individual requests.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Parent class for database models; SQLAlchemy collects their table metadata here.
Base = declarative_base()


def get_db():
    """Yield a database session for FastAPI dependencies."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
