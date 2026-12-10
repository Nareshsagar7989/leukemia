from uuid import uuid4

from bson import ObjectId
from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pymongo.asynchronous.database import AsyncDatabase

from app.database import get_database
from app.models.prediction import PREDICTIONS_COLLECTION, build_prediction_document
from app.schemas.prediction import (
    BatchPredictionResponse,
    PredictionHistoryResponse,
    PredictionResult,
)
from app.schemas.user import UserResponse
from app.services.auth_service import get_current_user_from_token
from app.services.prediction_service import predict_from_bytes
from app.services.report_service import generate_prediction_pdf

router = APIRouter(tags=["Predictions"])
bearer_scheme = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: AsyncDatabase = Depends(get_database),
) -> UserResponse:
    return await get_current_user_from_token(credentials.credentials, db)


def _serialize_prediction(doc: dict) -> PredictionResult:
    return PredictionResult(
        id=str(doc["_id"]),
        filename=doc["filename"],
        stage1_prediction=doc["stage1_prediction"],
        stage1_confidence=doc["stage1_confidence"],
        subtype_prediction=doc.get("subtype_prediction"),
        subtype_confidence=doc.get("subtype_confidence"),
        gradcam_base64=doc.get("gradcam_base64"),
        created_at=doc["created_at"],
    )


@router.post("/predict/single", response_model=PredictionResult)
async def predict_single(
    file: UploadFile = File(...),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncDatabase = Depends(get_database),
) -> PredictionResult:
    """Run two-stage leukemia detection on a single microscopic blood cell image."""
    image_bytes = await file.read()
    try:
        outcome = predict_from_bytes(image_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    doc = build_prediction_document(
        user_id=current_user.id,
        filename=file.filename or "image.png",
        **outcome,
    )
    res = await db[PREDICTIONS_COLLECTION].insert_one(doc)
    doc["_id"] = res.inserted_id
    return _serialize_prediction(doc)


@router.post("/predict/batch", response_model=BatchPredictionResponse)
async def predict_batch(
    files: list[UploadFile] = File(...),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncDatabase = Depends(get_database),
) -> BatchPredictionResponse:
    """Run two-stage leukemia detection on multiple images."""
    if not files:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one image file is required.",
        )

    batch_id = str(uuid4())
    results: list[PredictionResult] = []
    normal_count = 0
    leukemic_count = 0

    for file in files:
        image_bytes = await file.read()
        try:
            outcome = predict_from_bytes(image_bytes)
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"{file.filename}: {exc}",
            ) from exc

        if outcome["stage1_prediction"] == "Normal":
            normal_count += 1
        else:
            leukemic_count += 1

        doc = build_prediction_document(
            user_id=current_user.id,
            filename=file.filename or "image.png",
            batch_id=batch_id,
            **outcome,
        )
        res = await db[PREDICTIONS_COLLECTION].insert_one(doc)
        doc["_id"] = res.inserted_id
        results.append(_serialize_prediction(doc))

    return BatchPredictionResponse(
        batch_id=batch_id,
        total=len(results),
        normal_count=normal_count,
        leukemic_count=leukemic_count,
        results=results,
    )


@router.get("/predictions/history", response_model=PredictionHistoryResponse)
async def prediction_history(
    limit: int = 50,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncDatabase = Depends(get_database),
) -> PredictionHistoryResponse:
    """Return past predictions for the authenticated user."""
    cursor = (
        db[PREDICTIONS_COLLECTION]
        .find({"user_id": current_user.id})
        .sort("created_at", -1)
        .limit(limit)
    )
    docs = await cursor.to_list(length=limit)
    items = [_serialize_prediction(doc) for doc in docs]
    return PredictionHistoryResponse(total=len(items), items=items)


@router.get("/predictions/{prediction_id}/report")
async def download_prediction_report(
    prediction_id: str,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncDatabase = Depends(get_database),
) -> Response:
    """Generate and download a PDF diagnostic report for a prediction."""
    if not ObjectId.is_valid(prediction_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid prediction ID.")

    doc = await db[PREDICTIONS_COLLECTION].find_one(
        {"_id": ObjectId(prediction_id), "user_id": current_user.id}
    )
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prediction not found.")

    pdf_bytes = generate_prediction_pdf(doc, current_user.email)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="leukemia_report_{prediction_id}.pdf"'
        },
    )
