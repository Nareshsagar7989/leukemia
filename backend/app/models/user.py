from datetime import datetime, timezone
from typing import Any

from pymongo.asynchronous.database import AsyncDatabase

USERS_COLLECTION = "users"


def build_user_document(
    full_name: str,
    email: str,
    hashed_password: str,
    role: str = "user",
) -> dict[str, Any]:
    """Build a MongoDB document for a new user."""
    return {
        "full_name": full_name.strip(),
        "email": email.lower().strip(),
        "hashed_password": hashed_password,
        "role": role,
        "is_active": True,
        "created_at": datetime.now(timezone.utc),
    }


async def ensure_user_indexes(db: AsyncDatabase) -> None:
    """Ensure unique email index exists on the users collection."""
    await db[USERS_COLLECTION].create_index("email", unique=True)
