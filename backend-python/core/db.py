import os
from sqlmodel import SQLModel, create_engine, Session

DATABASE_URL = os.getenv("DATABASE_URL")
# Adjust Postgres URL for psycopg2/SQLModel format if needed.
if DATABASE_URL and DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

if not DATABASE_URL:
    # A default placeholder for local dev if dotenv doesn't load it
    DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/ai_visual_scraper"

engine = create_engine(DATABASE_URL)

def get_session():
    with Session(engine) as session:
        yield session
