import os
import secrets
import sqlite3
from datetime import datetime, timezone


def connect(database):
    connection = sqlite3.connect(database)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def initialize_database(database):
    os.makedirs(os.path.dirname(database), exist_ok=True)
    with connect(database) as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS saved_sources (
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                source_id TEXT NOT NULL,
                PRIMARY KEY (user_id, source_id)
            );
            CREATE TABLE IF NOT EXISTS search_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                query TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )


def create_user(database, name, email, password_hash):
    with connect(database) as connection:
        cursor = connection.execute(
            "INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)",
            (name, email, password_hash, datetime.now(timezone.utc).isoformat()),
        )
        return cursor.lastrowid


def get_user_by_email(database, email):
    with connect(database) as connection:
        row = connection.execute(
            "SELECT id, name, email, password_hash FROM users WHERE email = ?",
            (email,),
        ).fetchone()
        return dict(row) if row else None


def get_user_by_id(database, user_id):
    with connect(database) as connection:
        row = connection.execute(
            "SELECT id, name, email FROM users WHERE id = ?", (user_id,)
        ).fetchone()
        return dict(row) if row else None


def toggle_saved_source(database, user_id, source_id):
    with connect(database) as connection:
        saved = connection.execute(
            "SELECT 1 FROM saved_sources WHERE user_id = ? AND source_id = ?",
            (user_id, source_id),
        ).fetchone()
        if saved:
            connection.execute(
                "DELETE FROM saved_sources WHERE user_id = ? AND source_id = ?",
                (user_id, source_id),
            )
        else:
            connection.execute(
                "INSERT INTO saved_sources (user_id, source_id) VALUES (?, ?)",
                (user_id, source_id),
            )


def record_search(database, user_id, query):
    now = datetime.now(timezone.utc).isoformat()
    with connect(database) as connection:
        connection.execute(
            "DELETE FROM search_history WHERE user_id = ? AND lower(query) = lower(?)",
            (user_id, query),
        )
        connection.execute(
            "INSERT INTO search_history (user_id, query, created_at) VALUES (?, ?, ?)",
            (user_id, query, now),
        )
        connection.execute(
            """
            DELETE FROM search_history
            WHERE user_id = ? AND id NOT IN (
                SELECT id FROM search_history
                WHERE user_id = ?
                ORDER BY created_at DESC, id DESC
                LIMIT 12
            )
            """,
            (user_id, user_id),
        )


def get_user_activity(database, user_id):
    with connect(database) as connection:
        saved = connection.execute(
            "SELECT source_id FROM saved_sources WHERE user_id = ? ORDER BY rowid DESC",
            (user_id,),
        ).fetchall()
        history = connection.execute(
            """
            SELECT query FROM search_history
            WHERE user_id = ?
            ORDER BY created_at DESC, id DESC
            LIMIT 12
            """,
            (user_id,),
        ).fetchall()
        return {
            "saved": [row["source_id"] for row in saved],
            "history": [row["query"] for row in history],
        }
