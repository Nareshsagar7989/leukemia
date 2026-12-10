from datetime import datetime

from pydantic import BaseModel


class PredictionResult(BaseModel):
    id: str
    filename: str
    stage1_prediction: str
    stage1_confidence: float
    subtype_prediction: str | None = None
    subtype_confidence: float | None = None
    gradcam_base64: str | None = None
    created_at: datetime


class BatchPredictionResponse(BaseModel):
    batch_id: str
    total: int
    normal_count: int
    leukemic_count: int
    results: list[PredictionResult]


class PredictionHistoryResponse(BaseModel):
    total: int
    items: list[PredictionResult]
