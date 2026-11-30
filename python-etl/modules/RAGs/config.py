"""
config.py
Configuration and environment variable loader for RAG LLM module.
Loads API_KEY_OPEN_AI from .env file.
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Search paths for .env
CURRENT_DIR = Path(__file__).resolve().parent
MODULES_DIR = CURRENT_DIR.parent
PYTHON_ETL_DIR = MODULES_DIR.parent
PROJECT_ROOT = PYTHON_ETL_DIR.parent

ENV_PATHS = [
    PYTHON_ETL_DIR / ".env",
    PROJECT_ROOT / ".env",
    CURRENT_DIR / ".env"
]

# Load first found .env
ENV_LOADED_PATH = None
for env_path in ENV_PATHS:
    if env_path.exists():
        load_dotenv(dotenv_path=env_path)
        ENV_LOADED_PATH = str(env_path)
        break

# Support API_KEY_OPEN_AI (from user request) or OPENAI_API_KEY
OPENAI_API_KEY = os.getenv("API_KEY_OPEN_AI") or os.getenv("OPENAI_API_KEY") or ""

if OPENAI_API_KEY and not os.getenv("OPENAI_API_KEY"):
    os.environ["OPENAI_API_KEY"] = OPENAI_API_KEY


class RAGConfig:
    ENV_FILE = ENV_LOADED_PATH
    API_KEY = OPENAI_API_KEY
    MODEL_NAME = os.getenv("OPENAI_MODEL_NAME", "gpt-4o-mini")
    EMBEDDING_MODEL = os.getenv("OPENAI_EMBEDDING_MODEL", "text-embedding-3-small")
    TEMPERATURE = float(os.getenv("RAG_TEMPERATURE", "0.2"))
    MAX_TOKENS = int(os.getenv("RAG_MAX_TOKENS", "1500"))
    
    # Base directories
    DATA_DIR = str(PYTHON_ETL_DIR / "data")
    DOCS_DIR = str(PROJECT_ROOT / "doc" / "skill")
    
    # Retrieval settings
    TOP_K = int(os.getenv("RAG_TOP_K", "4"))
    
    @classmethod
    def validate(cls):
        """Validates configuration readiness"""
        if not cls.API_KEY:
            raise ValueError(
                "OpenAI API Key not found! Please set 'API_KEY_OPEN_AI' or 'OPENAI_API_KEY' in python-etl/.env"
            )
        return True
