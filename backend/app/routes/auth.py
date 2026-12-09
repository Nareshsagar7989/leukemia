from fastapi import APIRouter, Depends, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pymongo.asynchronous.database import AsyncDatabase

from app.database import get_database
from app.schemas.user import (
    TokenResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
)
from app.services.auth_service import (
    authenticate_user,
    get_current_user_from_token,
    register_user,
)

router = APIRouter(prefix="/auth", tags=["Auth"])
bearer_scheme = HTTPBearer()


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register(
    payload: UserRegisterRequest,
    db: AsyncDatabase = Depends(get_database),
) -> UserResponse:
    """Register a new user account."""
    return await register_user(db, payload)


@router.post("/login", response_model=TokenResponse)
async def login(
    payload: UserLoginRequest,
    db: AsyncDatabase = Depends(get_database),
) -> TokenResponse:
    """Authenticate a user and return a JWT access token."""
    return await authenticate_user(db, payload)


@router.get("/me", response_model=UserResponse)
async def get_me(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: AsyncDatabase = Depends(get_database),
) -> UserResponse:
    """Return the currently authenticated user's profile."""
    return await get_current_user_from_token(credentials.credentials, db)
