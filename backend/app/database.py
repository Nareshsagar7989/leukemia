from pymongo import AsyncMongoClient
from pymongo.asynchronous.database import AsyncDatabase

from app.config import get_settings

_client: AsyncMongoClient | None = None
_database: AsyncDatabase | None = None


async def connect_to_mongo() -> None:
    """Initialize the async MongoDB client and database reference."""
    global _client, _database
    if _client is not None:
        return

    settings = get_settings()
    _client = AsyncMongoClient(
        settings.mongo_uri,
        serverSelectionTimeoutMS=5000,
    )
    _database = _client[settings.DB_NAME]


async def close_mongo_connection() -> None:
    """Close the MongoDB client connection if open."""
    global _client, _database
    if _client is not None:
        await _client.close()
        _client = None
        _database = None


def get_database() -> AsyncDatabase:
    """FastAPI dependency that returns the active MongoDB database instance."""
    if _database is None:
        raise RuntimeError(
            "MongoDB is not initialized. Check your credentials in backend/.env."
        )
    return _database


async def ping_database() -> bool:
    """Verify live MongoDB connectivity with a ping command."""
    db = get_database()
    result = await db.command("ping")
    return result.get("ok") == 1
