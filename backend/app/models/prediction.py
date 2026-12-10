from datetime import datetime, timezone
from typing import Any

from pymongo.asynchronous.database import AsyncDatabase

PREDICTIONS_COLLECTION = "predictions"


def build_prediction_document(
    user_id: str,
    filename: str,
    stage1_prediction: str,
    stage1_confidence: float,
    subtype_prediction: str | None = None,
    subtype_confidence: float | None = None,
    gradcam_base64: str | None = None,
    batch_id: str | None = None,
) -> dict[str, Any]:
    """Build a MongoDB document for a leukemia prediction record."""
    return {
        "user_id": user_id,
        "batch_id": batch_id,
        "filename": filename,
        "stage1_prediction": stage1_prediction,
        "stage1_confidence": stage1_confidence,
        "subtype_prediction": subtype_prediction,
        "subtype_confidence": subtype_confidence,
        "gradcam_base64": gradcam_base64,
        "created_at": datetime.now(timezone.utc),
    }


async def ensure_prediction_indexes(db: AsyncDatabase) -> None:
    """Create index on (user_id, created_at) for fast history queries."""
    await db[PREDICTIONS_COLLECTION].create_index([("user_id", 1), ("created_at", -1)])
