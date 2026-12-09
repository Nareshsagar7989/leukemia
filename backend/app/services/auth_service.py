from datetime import datetime, timedelta, timezone
from typing import Any

import bcrypt
from bson import ObjectId
from fastapi import HTTPException, status
import jwt
from jwt import InvalidTokenError
from pymongo.asynchronous.database import AsyncDatabase
from pymongo.errors import DuplicateKeyError

from app.config import get_settings
from app.models.user import USERS_COLLECTION, build_user_document
from app.schemas.user import (
    TokenResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
)


def hash_password(password: str) -> str:
    """Hash a plain-text password using bcrypt."""
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain-text password against a bcrypt hash."""
    return bcrypt.checkpw(
        plain_password.encode("utf-8"),
        hashed_password.encode("utf-8"),
    )


def create_access_token(
    subject: str,
    extra_claims: dict[str, Any] | None = None,
) -> str:
    """Create a signed JWT access token."""
    settings = get_settings()
    if not settings.JWT_SECRET:
        raise RuntimeError("JWT_SECRET is not configured in backend/.env.")

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    payload: dict[str, Any] = {"sub": subject, "exp": expire}
    if extra_claims:
        payload.update(extra_claims)

    return jwt.encode(
        payload,
        settings.JWT_SECRET,
        algorithm=settings.JWT_ALGORITHM,
    )


def decode_access_token(token: str) -> dict[str, Any]:
    """Decode and validate a JWT access token."""
    settings = get_settings()
    if not settings.JWT_SECRET:
        raise RuntimeError("JWT_SECRET is not configured in backend/.env.")

    try:
        return jwt.decode(
            token,
            settings.JWT_SECRET,
            algorithms=[settings.JWT_ALGORITHM],
        )
    except InvalidTokenError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc


def _serialize_user(doc: dict[str, Any]) -> UserResponse:
    return UserResponse(
        id=str(doc["_id"]),
        full_name=doc["full_name"],
        email=doc["email"],
        role=doc.get("role", "user"),
        is_active=doc.get("is_active", True),
        created_at=doc["created_at"],
    )


async def register_user(
    db: AsyncDatabase,
    payload: UserRegisterRequest,
) -> UserResponse:
    """Register a new user in MongoDB."""
    email = payload.email.lower().strip()
    existing = await db[USERS_COLLECTION].find_one({"email": email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered.",
        )

    user_doc = build_user_document(
        full_name=payload.full_name,
        email=email,
        hashed_password=hash_password(payload.password),
    )

    try:
        result = await db[USERS_COLLECTION].insert_one(user_doc)
    except DuplicateKeyError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered.",
        ) from exc

    user_doc["_id"] = result.inserted_id
    return _serialize_user(user_doc)


async def authenticate_user(
    db: AsyncDatabase,
    payload: UserLoginRequest,
) -> TokenResponse:
    """Authenticate a user and return a JWT access token."""
    email = payload.email.lower().strip()
    user_doc = await db[USERS_COLLECTION].find_one({"email": email})
    if not user_doc or not verify_password(
        payload.password, user_doc["hashed_password"]
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user_doc.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive.",
        )

    user = _serialize_user(user_doc)
    token = create_access_token(
        subject=user.id,
        extra_claims={"email": user.email, "role": user.role},
    )
    return TokenResponse(access_token=token, user=user)


async def get_current_user_from_token(
    token: str,
    db: AsyncDatabase,
) -> UserResponse:
    """Resolve the current user from a bearer JWT token."""
    claims = decode_access_token(token)
    user_id = claims.get("sub")
    if not user_id or not ObjectId.is_valid(user_id):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_doc = await db[USERS_COLLECTION].find_one({"_id": ObjectId(user_id)})
    if not user_doc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return _serialize_user(user_doc)
