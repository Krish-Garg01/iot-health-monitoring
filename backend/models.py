from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class RawData(BaseModel):
    heart_rate: float = Field(..., ge=0, le=300)
    spo2: float = Field(..., ge=0, le=100)
    body_temp: float = Field(..., ge=30, le=45)
    room_temp: float = Field(..., ge=-20, le=60)
    movement_score: float = Field(..., ge=0, le=20)


class TelemetryPayload(BaseModel):
    patient_id: str
    name: str
    heart_rate: float = Field(..., ge=0, le=300)
    spo2: float = Field(..., ge=0, le=100)
    body_temp: float = Field(..., ge=30, le=45)
    room_temp: float = Field(..., ge=-20, le=60)
    movement_score: float = Field(..., ge=0, le=20)


class DiagnosticResponse(BaseModel):
    patient: str
    xgb_context_status: str
    fuzzy_fever_status: str
    final_system_alert: str
    raw_data: RawData
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class PatientHistory(BaseModel):
    patient_id: str
    records: list[DiagnosticResponse]
    count: int


class AlertLog(BaseModel):
    alert_id: str
    severity: str
    timestamp: datetime
    patient_id: str
    context: dict
    acknowledged: bool = False


class SystemStatus(BaseModel):
    status: str
    xgb_model_loaded: bool
    fuzzy_engine_ready: bool
    patients_active: int
    uptime_seconds: float
