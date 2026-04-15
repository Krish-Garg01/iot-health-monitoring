import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import json


def generate_synthetic_data(n_samples: int = 5000, output_file: str = 'synthetic_health_data.csv'):
    np.random.seed(42)
    
    data = []
    
    for _ in range(n_samples):
        status_choice = np.random.choice([0, 1, 2], p=[0.33, 0.34, 0.33])
        
        if status_choice == 0:
            status = 'Normal_Rest'
            heart_rate = np.random.normal(72, 8)
            movement_score = np.random.normal(2, 1.5)
            heart_rate += np.random.normal(0, 3)
        
        elif status_choice == 1:
            status = 'Normal_Active'
            movement_score = np.random.normal(8, 2)
            heart_rate = np.random.normal(120, 15)
            heart_rate += movement_score * np.random.normal(1.5, 0.3)
        
        else:
            status = 'Critical_Anomaly'
            movement_score = np.random.normal(1, 1.5)
            heart_rate = np.random.normal(110, 12)
            heart_rate += np.random.normal(5, 3)
        
        heart_rate = np.clip(heart_rate, 40, 200)
        movement_score = np.clip(movement_score, 0, 12)
        
        spo2 = np.random.normal(97, 1.5)
        spo2 = np.clip(spo2, 90, 100)
        
        body_temp = np.random.normal(37.1, 0.5)
        body_temp = np.clip(body_temp, 35, 40)
        
        room_temp = np.random.uniform(18, 32)
        
        if body_temp > 38.5:
            fever_status = 'CRITICAL: Clinical Fever' if room_temp < 28 else 'WARNING: Environmental Heat'
        elif body_temp > 37.5 and room_temp > 26:
            fever_status = 'WARNING: Environmental Heat'
        else:
            fever_status = 'NORMAL: No Fever Risk'
        
        if status == 'Critical_Anomaly' and body_temp > 38:
            alert = 'CRITICAL MEDICAL ALERT'
        elif 'CRITICAL' in fever_status:
            alert = 'CRITICAL MEDICAL ALERT'
        elif 'WARNING' in fever_status or status == 'Critical_Anomaly':
            alert = 'WARNING'
        else:
            alert = 'NORMAL'
        
        data.append({
            'heart_rate': round(heart_rate, 1),
            'spo2': round(spo2, 1),
            'body_temp': round(body_temp, 1),
            'room_temp': round(room_temp, 1),
            'movement_score': round(movement_score, 2),
            'status_encoded': status_choice,
            'status': status,
            'fever_status': fever_status,
            'final_alert': alert
        })
    
    df = pd.DataFrame(data)
    df.to_csv(output_file, index=False)
    
    print(f"Generated {len(df)} synthetic samples")
    print(f"Status distribution:\n{df['status'].value_counts()}")
    print(f"Alert distribution:\n{df['final_alert'].value_counts()}")
    print(f"Saved to {output_file}")
    
    return df


if __name__ == '__main__':
    generate_synthetic_data()
