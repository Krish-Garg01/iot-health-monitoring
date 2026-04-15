
# 🏥 Context-Aware Smart Health Monitoring System

![IoT](https://img.shields.io/badge/IoT-ESP32-blue.svg?style=flat-square)
![Machine Learning](https://img.shields.io/badge/Machine%20Learning-XGBoost-orange.svg?style=flat-square)
![Fuzzy Logic](https://img.shields.io/badge/Logic-scikit--fuzzy-green.svg?style=flat-square)
![Backend](https://img.shields.io/badge/Backend-FastAPI-teal.svg?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)

An advanced, edge-to-server IoT healthcare framework designed to eliminate clinical "alarm fatigue." This system dynamically analyzes physiological vitals (Heart Rate, SpO2, Body Temp) against physical context (Movement via Accelerometer) and environmental context (Room Temp) to provide highly accurate, autonomous patient diagnostics.

---

## 📑 Table of Contents
1. [System Architecture](#-system-architecture)
2. [Hardware Edge Node](#-hardware-edge-node)
3. [Software Processing Node](#-software-processing-node)
4. [Installation & Setup](#-installation--setup)
5. [Code Snippets & Core Logic](#-code-snippets--core-logic)
6. [API Reference](#-api-reference)
7. [Future Enhancements](#-future-enhancements)

---

## 🏗️ System Architecture

This project utilizes a **Two-Tier Edge-to-Server Architecture**:

* **Edge Node (Data Acquisition):** An ESP32 gathers real-time telemetry from connected sensors and transmits JSON payloads over HTTP/MQTT.
* **Processing Node (Server Analytics):** A Python-based FastAPI server processes incoming payloads through a dual-layered diagnostic engine:
  * **Tier 1 (Automated Context):** An XGBoost Classifier that correlates vitals with physical movement.
  * **Tier 2 (Environmental Filter):** A Fuzzy Inference System that correlates core body temperature with ambient room temperature.

---

## 🔌 Hardware Edge Node

The hardware layer prioritizes low latency and cost-effectiveness while providing robust contextual data.

### Components
* **ESP32 DevKit V1:** Dual-core WiFi/Bluetooth microcontroller acting as the central hub.
* **MAX30100:** Pulse Oximeter and Heart Rate Sensor (I2C).
* **DS18B20:** Waterproof Digital Temperature Sensor for core body temp (1-Wire).
* **MPU6050:** 6-axis Accelerometer & Gyroscope (I2C) used to calculate the real-time "Movement Score."
* **DHT11 / HDC1080:** Environmental sensor for ambient Room Temperature and Humidity.

---

## 🧠 Software Processing Node

### Tier 1: Contextual Machine Learning (XGBoost)
The standard threshold model triggers false alarms during exercise. Our XGBoost model solves this.
* **Input Features:** `heart_rate`, `spo2`, `body_temp`, `movement_score`.
* **Disambiguation Logic:**
  * `145 BPM + High Movement` = **Normal_Active** (Patient is exercising).
  * `145 BPM + Low Movement` = **Critical_Anomaly** (Resting Tachycardia).

### Tier 2: Environmental Fuzzy Logic Filter
Uses `scikit-fuzzy` to prevent temperature-based false alarms.
* **Input Rules:**
  * `High Body Temp + Normal Room Temp` = **CRITICAL: Clinical Fever Detected**
  * `High Body Temp + Hot Room Temp` = **WARNING: Environmental Heat Risk**

---

## 🚀 Installation & Setup

### Prerequisites
* **Python 3.9+**
* **Arduino IDE** (with ESP32 board manager installed)

### 1. Clone the Repository
```bash
git clone [https://github.com/yourusername/Context-Aware-Health-Monitor.git](https://github.com/yourusername/Context-Aware-Health-Monitor.git)
cd Context-Aware-Health-Monitor
2. Backend Setup
Bash
# Create and activate virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install fastapi uvicorn xgboost pandas scikit-learn joblib scikit-fuzzy
3. Bootstrap the Machine Learning Engine
Generate the synthetic clinical dataset and train the XGBoost model.

Bash
python backend/data_generator.py
python backend/model_pipeline.py
4. Run the API Server
Bash
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
💻 Code Snippets & Core Logic
1. ESP32 Arduino Payload Generation (C++)
The ESP32 calculates the movement vector magnitude and transmits the data.

C++
// Pseudocode for ESP32 Payload Generation
float calcMovementScore(float ax, float ay, float az) {
    // Calculate magnitude vector minus 1G gravity
    return abs(sqrt(sq(ax) + sq(ay) + sq(az)) - 1.0);
}

void sendTelemetry() {
    StaticJsonDocument<200> doc;
    doc["patient_id"] = "PT-8472";
    doc["name"] = "Kartik";
    doc["heart_rate"] = readMAX30100_HR();
    doc["spo2"] = readMAX30100_SpO2();
    doc["body_temp"] = readDS18B20();
    doc["room_temp"] = readDHT11();
    doc["movement_score"] = calcMovementScore(ax, ay, az);

    // HTTP POST to FastAPI
    http.begin("http://YOUR_SERVER_IP:8000/api/telemetry");
    http.addHeader("Content-Type", "application/json");
    int httpResponseCode = http.POST(serializeJson(doc));
}
2. Tier 1: XGBoost Training Logic (Python)
Python
import xgboost as xgb
from sklearn.model_selection import train_test_split

# Features exclude room_temp (handled by Tier 2)
X = df[['heart_rate', 'spo2', 'body_temp', 'movement_score']]
y = df['status_encoded']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

model = xgb.XGBClassifier(max_depth=4, learning_rate=0.1, n_estimators=100)
model.fit(X_train, y_train)
model.save_model("xgb_tier1_model.json")
3. Tier 2: Fuzzy Logic Inference (Python)
Python
import skfuzzy as fuzz
from skfuzzy import control as ctrl

# Define Rules
rule1 = ctrl.Rule(body_temp['high'] & room_temp['normal'], fever_risk['critical_fever'])
rule2 = ctrl.Rule(body_temp['high'] & room_temp['hot'], fever_risk['environmental_warning'])

risk_ctrl = ctrl.ControlSystem([rule1, rule2])
risk_sim = ctrl.ControlSystemSimulation(risk_ctrl)

def get_fever_status(body_t, room_t):
    risk_sim.input['body_temp'] = body_t
    risk_sim.input['room_temp'] = room_t
    risk_sim.compute()
    return risk_sim.output['fever_risk']
📡 API Reference
POST /api/telemetry
Description: Ingests live sensor data from the ESP32, runs Tier 1 and Tier 2 analytics, and returns a unified diagnostic string.

Request Body (JSON):

JSON
{
  "patient_id": "PT-8472",
  "name": "Kartik",
  "heart_rate": 145.5,
  "spo2": 97.0,
  "body_temp": 37.6,
  "room_temp": 24.5,
  "movement_score": 8.2
}
Response (JSON):

JSON
{
  "patient": "Kartik (PT-8472)",
  "xgb_context_status": "Normal_Active",
  "fuzzy_fever_status": "NORMAL: No Fever Risk",
  "final_system_alert": "NORMAL"
}
🔮 Future Enhancements
Edge-Computed AI: Quantize the XGBoost model using TensorFlow Lite for Microcontrollers to run inference directly on the ESP32, reducing network dependency.

Real-Time React Dashboard: Build a WebSockets-powered dashboard using Recharts for live plotting of the SpO2 plethysmograph and movement vectors.

Advanced Biometrics: Integrate the AD8232 ECG sensor for deep cardiovascular anomaly detection.