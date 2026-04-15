from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import asyncio
from datetime import datetime
import uuid
from typing import Dict, List

from models import (
    TelemetryPayload, DiagnosticResponse, RawData,
    PatientHistory, AlertLog, SystemStatus
)
from model_pipeline import predict_context
from fuzzy_engine import create_fuzzy_engine


app = FastAPI(
    title="Smart Health Monitoring System",
    description="IoT Healthcare Analytics Engine",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

xgb_model = None
fuzzy_engine = None
model_threshold = 0.5  # Add threshold tracking
patient_data: Dict[str, List[DiagnosticResponse]] = {}
alert_log: List[AlertLog] = []
active_connections: List[WebSocket] = []
system_start_time = datetime.utcnow()
current_model = 'default'  # Track which model is being used


@app.on_event("startup")
async def startup_event():
    global xgb_model, fuzzy_engine, model_threshold, current_model
    from model_pipeline import load_model
    
    print("Loading XGBoost model...")
    # Try to load optimized MIMIC model v4 (best overall), fallback to v3, then default
    try:
        xgb_model, scaler, features, model_threshold = load_model('mimic_v4')
        current_model = 'mimic_v4'
        print(f"✅ Loaded MIMIC v4 (Best Performance)")
    except:
        try:
            print("⚠️ MIMIC v4 not available, trying v3...")
            xgb_model, scaler, features, model_threshold = load_model('mimic_v3')
            current_model = 'mimic_v3'
            print(f"✅ Loaded MIMIC v3 (SMOTE-optimized)")
        except:
            print("⚠️ MIMIC models not available, using default model")
            xgb_model, scaler, features, model_threshold = load_model('default')
            current_model = 'default'
    
    print("Initializing Fuzzy Logic Engine...")
    fuzzy_engine = create_fuzzy_engine()
    
    print("System ready!")


@app.post("/api/telemetry", response_model=DiagnosticResponse)
async def process_telemetry(payload: TelemetryPayload) -> DiagnosticResponse:
    # Use the current model (mimic_v3 if available, else default)
    xgb_status, confidence, probs = predict_context(
        payload.heart_rate,
        payload.spo2,
        payload.body_temp,
        payload.movement_score,
        model_name=current_model
    )
    
    fuzzy_status, risk_score = fuzzy_engine.infer(
        payload.body_temp,
        payload.room_temp
    )
    
    if xgb_status == 'Critical_Anomaly' and payload.body_temp > 38:
        final_alert = 'CRITICAL MEDICAL ALERT'
    elif 'CRITICAL' in fuzzy_status:
        final_alert = 'CRITICAL MEDICAL ALERT'
    elif 'WARNING' in fuzzy_status or xgb_status == 'Critical_Anomaly':
        final_alert = 'WARNING'
    else:
        final_alert = 'NORMAL'
    
    if final_alert != 'NORMAL':
        alert_entry = AlertLog(
            alert_id=str(uuid.uuid4()),
            severity=final_alert,
            timestamp=datetime.utcnow(),
            patient_id=payload.patient_id,
            context={
                'xgb_status': xgb_status,
                'fuzzy_status': fuzzy_status,
                'confidence': float(confidence),
                'model': current_model
            }
        )
        alert_log.append(alert_entry)
    
    response = DiagnosticResponse(
        patient=f"{payload.name} ({payload.patient_id})",
        xgb_context_status=xgb_status,
        fuzzy_fever_status=fuzzy_status,
        final_system_alert=final_alert,
        raw_data=RawData(
            heart_rate=payload.heart_rate,
            spo2=payload.spo2,
            body_temp=payload.body_temp,
            room_temp=payload.room_temp,
            movement_score=payload.movement_score
        ),
        timestamp=datetime.utcnow()
    )
    
    if payload.patient_id not in patient_data:
        patient_data[payload.patient_id] = []
    
    patient_data[payload.patient_id].append(response)
    if len(patient_data[payload.patient_id]) > 1000:
        patient_data[payload.patient_id] = patient_data[payload.patient_id][-1000:]
    
    for connection in active_connections:
        try:
            await connection.send_json(response.dict())
        except Exception:
            pass
    
    return response


@app.get("/api/patients/{patient_id}/history", response_model=PatientHistory)
async def get_patient_history(patient_id: str, limit: int = 100):
    if patient_id not in patient_data:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    records = patient_data[patient_id][-limit:]
    return PatientHistory(
        patient_id=patient_id,
        records=records,
        count=len(records)
    )


@app.get("/api/alerts", response_model=List[AlertLog])
async def get_alerts(severity: str = "all", limit: int = 50):
    alerts = alert_log[-limit:]
    
    if severity != "all":
        alerts = [a for a in alerts if a.severity == severity]
    
    return alerts


@app.post("/api/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(alert_id: str):
    for alert in alert_log:
        if alert.alert_id == alert_id:
            alert.acknowledged = True
            return {"status": "acknowledged", "alert_id": alert_id}
    
    raise HTTPException(status_code=404, detail="Alert not found")


@app.get("/api/status", response_model=SystemStatus)
async def get_system_status():
    uptime = (datetime.utcnow() - system_start_time).total_seconds()
    
    return SystemStatus(
        status="operational",
        xgb_model_loaded=xgb_model is not None,
        fuzzy_engine_ready=fuzzy_engine is not None,
        patients_active=len(patient_data),
        uptime_seconds=uptime
    )


@app.get("/api/model-metrics")
async def get_model_metrics():
    if xgb_model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    # Metrics based on current model
    model_details = {
        'mimic_v4': {
            "model_name": "MIMIC v4 (SMOTETomek) ⭐ RECOMMENDED",
            "description": "Optimized for medical anomaly detection with SMOTETomek resampling + hyperparameter tuning",
            "training_data": "MIMIC-III Dataset (5,000 samples, 9.8% anomalies)",
            "threshold": 0.65,
            "training_metrics": {
                "accuracy": 0.8960,
                "precision": 0.5083,
                "recall": 0.5755,
                "f1_score": 0.5398,
                "anomaly_detection_rate": "57.5%",
                "anomalies_caught": "61/106"
            },
            "comparison": {
                "baseline_recall": 0.3868,
                "improvement": "+48.8% recall"
            }
        },
        'mimic_v3': {
            "model_name": "MIMIC v3 (SMOTE)",
            "description": "SMOTE-based resampling with threshold tuning",
            "training_data": "MIMIC-III Dataset (5,000 samples, 9.8% anomalies)",
            "threshold": 0.65,
            "training_metrics": {
                "accuracy": 0.8900,
                "precision": 0.4841,
                "recall": 0.5755,
                "f1_score": 0.5259,
                "anomaly_detection_rate": "57.5%"
            }
        },
        'mimic_v6': {
            "model_name": "MIMIC v6 (Balanced Features)",
            "description": "6-feature balanced set with restored movement_score importance",
            "training_data": "MIMIC-III Dataset (5,000 samples)",
            "threshold": 0.70,
            "training_metrics": {
                "accuracy": 0.8990,
                "precision": 0.5225,
                "recall": 0.5472,
                "f1_score": 0.5346,
                "anomaly_detection_rate": "54.7%"
            }
        },
        'default': {
            "model_name": "Default Model",
            "description": "Baseline XGBoost classifier",
            "training_data": "Synthetic Health Data (5,000 samples, 28% anomalies)",
            "threshold": 0.5,
            "training_metrics": {
                "accuracy": 0.9760,
                "precision": 0.9762,
                "recall": 0.9760,
                "f1_score": 0.9761
            }
        }
    }
    
    model_info = model_details.get(current_model, model_details['default'])
    
    return {
        **model_info,
        "current_model": current_model,
        "model_type": "XGBoost Classifier",
        "version": "2.0.3",
        "features": ["heart_rate", "spo2", "body_temp", "movement_score"],
        "available_models": list(model_details.keys()),
        "fuzzy_engine": {
            "type": "Scikit-Fuzzy Control System",
            "rules": 12,
            "input_variables": ["body_temp", "room_temp"],
            "output_variable": "fever_risk"
        }
    }


@app.post("/api/model/switch")
async def switch_model(model_name: str = "mimic_v4"):
    """Switch between available models: default, mimic_v3, mimic_v4, mimic_v6"""
    global current_model, xgb_model, model_threshold
    
    available_models = ["default", "mimic_v3", "mimic_v4", "mimic_v6"]
    
    if model_name not in available_models:
        raise HTTPException(status_code=400, detail=f"Unknown model. Available: {available_models}")
    
    try:
        from model_pipeline import load_model
        xgb_model, scaler, features, model_threshold = load_model(model_name)
        current_model = model_name
        
        model_names_friendly = {
            'mimic_v4': 'MIMIC v4 (SMOTETomek - Best)',
            'mimic_v3': 'MIMIC v3 (SMOTE)',
            'mimic_v6': 'MIMIC v6 (Balanced Features)',
            'default': 'Default Model'
        }
        
        return {
            "status": "switched",
            "model": model_name,
            "model_name": model_names_friendly.get(model_name, model_name),
            "threshold": model_threshold,
            "message": f"Now running {model_names_friendly.get(model_name, model_name)}"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.websocket("/ws/telemetry")
async def websocket_telemetry(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        active_connections.remove(websocket)


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "models_ready": xgb_model is not None and fuzzy_engine is not None
    }


@app.get("/")
async def root():
    return {
        "name": "Smart Health Monitoring System",
        "version": "1.0.0",
        "docs": "/docs",
        "status": await health_check()
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
