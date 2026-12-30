"""SQLAlchemy engine and a per-request session."""
from sqlalchemy import URL, create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from . import config

url = URL.create("mysql+pymysql", username=config.DB_USER, password=config.DB_PASSWORD,
                 host=config.DB_HOST, port=config.DB_PORT, database=config.DB_NAME)
engine = create_engine(url, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
if __name__ == "__main__":
    with engine.connect() as connection:
        print("MySQL connection successful!")
