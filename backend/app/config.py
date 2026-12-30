"""Settings from backend/.env, so no password lives in the code."""
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", "3306"))
DB_NAME = os.getenv("DB_NAME", "fraudshield_db")
DB_USER = os.getenv("DB_USER", "fraudshield")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5500").split(",")
MODEL_PATH = Path(__file__).resolve().parent / "ml" / "model.joblib"
