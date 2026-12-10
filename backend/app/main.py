from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pymongo.errors import PyMongoError

from app.config import get_settings
from app.database import (
    close_mongo_connection,
    connect_to_mongo,
    get_database,
    ping_database,
)
from app.models.prediction import ensure_prediction_indexes
from app.models.user import ensure_user_indexes
from app.routes.auth import router as auth_router
from app.routes.predict import router as predict_router
from app.services.prediction_service import load_models

logger = logging.getLogger(__name__)
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage MongoDB client startup and shutdown."""
    try:
        load_models()
        logger.info("ML models loaded successfully.")
    except Exception as exc:
        logger.warning("ML models could not be loaded at startup: %s", exc)

    try:
        await connect_to_mongo()
        await ping_database()
        await ensure_user_indexes(get_database())
        await ensure_prediction_indexes(get_database())
        logger.info("Connected to MongoDB database '%s'.", settings.DB_NAME)
    except (ValueError, PyMongoError) as exc:
        logger.warning("MongoDB connection not ready at startup: %s", exc)

    try:
        yield
    finally:
        await close_mongo_connection()
        logger.info("MongoDB connection closed.")


app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG,
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)
app.include_router(predict_router)


@app.get("/", tags=["Root"])
async def root() -> dict[str, str]:
    """Basic root endpoint."""
    return {"message": f"{settings.APP_NAME} is running"}


@app.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    """Liveness check for the API service."""
    return {"status": "ok", "app": settings.APP_NAME}


@app.get("/health/db", tags=["Health"])
async def database_health_check() -> dict[str, str]:
    """Readiness check that verifies MongoDB connectivity."""
    try:
        connected = await ping_database()
    except (RuntimeError, PyMongoError) as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"MongoDB unavailable: {exc}",
        ) from exc

    if not connected:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="MongoDB ping failed.",
        )

    return {"status": "connected", "database": settings.DB_NAME}
