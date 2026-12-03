import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "tts_app.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'user',
                daily_limit INTEGER NOT NULL DEFAULT 25,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS speech_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                text TEXT NOT NULL,
                language TEXT NOT NULL,
                language_name TEXT NOT NULL,
                voice TEXT NOT NULL,
                voice_name TEXT NOT NULL,
                rate TEXT NOT NULL DEFAULT '+0%',
                pitch TEXT NOT NULL DEFAULT '+0Hz',
                audio_url TEXT NOT NULL,
                is_favorite INTEGER NOT NULL DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
            """
        )
        # Safely migrate existing Level 2 database if user_id column does not exist yet
        try:
            conn.execute("ALTER TABLE speech_history ADD COLUMN user_id INTEGER")
        except sqlite3.OperationalError:
            pass
        conn.commit()
