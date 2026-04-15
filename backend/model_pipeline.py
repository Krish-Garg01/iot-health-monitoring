import xgboost as xgb
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
import joblib
import os


MODEL_SAVE_PATH = 'xgb_tier1_model.joblib'
MODEL_JSON_PATH = 'xgb_tier1_model.json'
SCALER_PATH = 'xgb_scaler.joblib'


def load_training_data(csv_file: str = 'synthetic_health_data.csv'):
    if not os.path.exists(csv_file):
        from data_generator import generate_synthetic_data
        generate_synthetic_data(csv_file)
    
    df = pd.read_csv(csv_file)
    return df


def prepare_features(df: pd.DataFrame):
    feature_cols = ['heart_rate', 'spo2', 'body_temp', 'movement_score']
    X = df[feature_cols].copy()
    
    from sklearn.preprocessing import StandardScaler
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    return X_scaled, scaler, feature_cols


def train_xgboost_model(df: pd.DataFrame = None):
    if df is None:
        df = load_training_data()
    
    print("Preparing features...")
    X, scaler, feature_cols = prepare_features(df)
    y = df['status_encoded'].values
    
    print(f"Feature matrix shape: {X.shape}")
    print(f"Label distribution: {np.bincount(y)}")
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"\nTraining set size: {X_train.shape[0]}")
    print(f"Test set size: {X_test.shape[0]}")
    
    print("\nTraining XGBoost model...")
    model = xgb.XGBClassifier(
        max_depth=4,
        learning_rate=0.05,
        n_estimators=100,
        subsample=0.7,
        colsample_bytree=0.7,
        colsample_bylevel=0.7,
        min_child_weight=5,
        gamma=1.0,
        reg_alpha=0.1,
        reg_lambda=1.0,
        random_state=42,
        use_label_encoder=False,
        eval_metric='logloss',
        tree_method='hist',
        device='cpu',
        objective='binary:logistic'
    )
    
    model.fit(
        X_train, y_train,
        eval_set=[(X_test, y_test)],
        verbose=False
    )
    
    y_pred = model.predict(X_test)
    
    print("\nModel Performance:")
    print(f"Accuracy:  {accuracy_score(y_test, y_pred):.4f}")
    print(f"Precision: {precision_score(y_test, y_pred, average='weighted'):.4f}")
    print(f"Recall:    {recall_score(y_test, y_pred, average='weighted'):.4f}")
    print(f"F1-Score:  {f1_score(y_test, y_pred, average='weighted'):.4f}")
    
    print("\nConfusion Matrix:")
    print(confusion_matrix(y_test, y_pred))
    
    print(f"\nFeature Importance:")
    for feat, importance in sorted(zip(feature_cols, model.feature_importances_), 
                                   key=lambda x: x[1], reverse=True):
        print(f"  {feat}: {importance:.4f}")
    
    print(f"\nSaving model to {MODEL_SAVE_PATH}...")
    joblib.dump(model, MODEL_SAVE_PATH)
    
    print(f"Saving scaler to {SCALER_PATH}...")
    joblib.dump(scaler, SCALER_PATH)
    
    return model, scaler, feature_cols


def load_model(model_name: str = 'mimic_v4'):
    """
    Load model with optional optimized threshold support
    
    Args:
        model_name: 'default' (baseline), 'mimic_v3', 'mimic_v4', 'mimic_v6' or specific model path
    
    Returns:
        tuple: (model, scaler, feature_cols, threshold)
    """
    feature_cols = ['heart_rate', 'spo2', 'body_temp', 'movement_score']
    threshold = 0.5  # default threshold
    
    model_configs = {
        'mimic_v3': {
            'model_path': 'xgb_mimic_model_v3.joblib',
            'scaler_path': 'mimic_scaler_v3.joblib',
            'threshold_path': 'mimic_threshold_v3.txt',
            'desc': 'SMOTE (57.5% recall)'
        },
        'mimic_v4': {
            'model_path': 'xgb_mimic_model_v4.joblib',
            'scaler_path': 'mimic_scaler_v4.joblib',
            'threshold_path': 'mimic_threshold_v4.txt',
            'desc': 'SMOTETomek - BEST (57.5% recall, 0.5398 F1) ⭐'
        },
        'mimic_v6': {
            'model_path': 'xgb_mimic_model_v6.joblib',
            'scaler_path': 'mimic_scaler_v6.joblib',
            'threshold_path': 'mimic_threshold_v6.txt',
            'desc': 'Balanced 6 features (54.7% recall, 0.899 acc)'
        }
    }
    
    if model_name in model_configs:
        config = model_configs[model_name]
        
        if os.path.exists(config['model_path']):
            print(f"Loading {model_name}: {config['desc']}...")
            model = joblib.load(config['model_path'])
            scaler = joblib.load(config['scaler_path'])
            
            if os.path.exists(config['threshold_path']):
                with open(config['threshold_path'], 'r') as f:
                    threshold = float(f.read().strip())
                print(f"  Threshold: {threshold}, F1-Score optimized")
        else:
            print(f"{model_name} model not found. Falling back to default model...")
            return load_model('default')
    else:
        # Default model
        if not os.path.exists(MODEL_SAVE_PATH):
            print(f"Model not found at {MODEL_SAVE_PATH}. Training new model...")
            model, scaler, features = train_xgboost_model()
            return model, scaler, features, threshold
        
        print(f"Loading default model from {MODEL_SAVE_PATH}...")
        model = joblib.load(MODEL_SAVE_PATH)
        scaler = joblib.load(SCALER_PATH)
    
    return model, scaler, feature_cols, threshold


def predict_context(heart_rate: float, spo2: float, body_temp: float, movement_score: float, model_name: str = 'default'):
    """
    Predict health status with optional model selection
    
    Args:
        heart_rate, spo2, body_temp, movement_score: vital signs
        model_name: 'default' or 'mimic_v3' for optimized recall
    
    Returns:
        tuple: (status, confidence, probabilities)
    """
    model, scaler, feature_cols, threshold = load_model(model_name)
    
    X = np.array([[heart_rate, spo2, body_temp, movement_score]])
    X_scaled = scaler.transform(X)
    
    # Use probability threshold for prediction
    probabilities = model.predict_proba(X_scaled)[0]
    prediction = 1 if probabilities[1] >= threshold else 0
    confidence = probabilities[1]
    
    status_map = {0: 'Normal_Rest', 1: 'Critical_Anomaly'}
    status = status_map[prediction]
    
    return status, confidence, probabilities


if __name__ == '__main__':
    train_xgboost_model()
