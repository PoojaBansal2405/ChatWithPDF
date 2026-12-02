from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BACKEND_DIR/ "data"
UPLOAD_DIR = DATA_DIR/ "uploads"
VECTOR_STORE_DIR = DATA_DIR / "vector_store"