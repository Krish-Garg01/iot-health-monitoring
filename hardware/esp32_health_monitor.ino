/*
  ============================================================
  ESP32 SMART HEALTH MONITORING SYSTEM
  ============================================================
  
  REQUIRED LIBRARIES (Install in Arduino IDE):
  - WiFi (built-in)
  - HTTPClient (built-in)
  - ArduinoJson (by Benoit Blanchon)
  - MAX30100lib (by OXullo Intersecans)
  - OneWire (by Jim Studt, Paul Stoffregen)
  - DallasTemperature (by Miles Burton, Tim Newsome, Guil Barros, Rob Tillaart)
  - DHT sensor library (by Adafruit)
  - MPU6050 (by Jeff Rowberg)
  
  PIN MAPPING:
  - MAX30100 SDA/SCL: GPIO 21/22 (I2C)
  - MPU6050 SDA/SCL: GPIO 21/22 (I2C, same bus as MAX30100)
  - DS18B20: GPIO 16 (OneWire)
  - DHT11: GPIO 23 (Digital)
  
  CONFIGURATION:
  1. Update ssid & password with your WiFi details
  2. Update serverUrl with your backend IP (check ifconfig/ipconfig on your PC)
  3. Verify all sensors are physically connected correctly
  4. Upload to ESP32 and monitor Serial output
  
  SERIAL OUTPUT: 115200 baud
  DATA SEND INTERVAL: 2 seconds to backend
  
============================================================
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include "MAX30100_PulseOximeter.h"
#include <OneWire.h>
#include <DallasTemperature.h>
#include "DHT.h"
#include "MPU6050.h"

// ================== PIN CONFIG ==================
#define DHTPIN 23
#define DHTTYPE DHT11

#define ONE_WIRE_BUS 16   // ✅ DS18B20

#define SDA_PIN 21
#define SCL_PIN 22

// ================== WIFI CONFIG ==================
const char* ssid = "YOUR_SSID";
const char* password = "YOUR_PASSWORD";
const char* serverUrl = "http://192.168.1.100:8000/api/telemetry";  // ✅ UPDATE IP
const int httpTimeout = 5000;  // 5 second timeout

// ================== OBJECTS ==================
WiFiClient wifiClient;
HTTPClient http;

PulseOximeter pox;
DHT dht(DHTPIN, DHTTYPE);
OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature tempSensors(&oneWire);
MPU6050 mpu;

// ================== DATA ==================
const char* patientId = "PT-8472";
const char* patientName = "Kartik";

float heartRate = 0;
float spo2 = 0;
float bodyTemp = 0;
float roomTemp = 0;
float movementScore = 0;

// ================== TIMER ==================
uint32_t lastReport = 0;

// ================== MOVEMENT ==================
float calculateMovementScore(float ax, float ay, float az) {
  // Calculate acceleration magnitude (tells us overall movement)
  float magnitude = sqrt(ax*ax + ay*ay + az*az);
  
  // Gravity is ~1.0 when stationary, deviation = movement
  float movementVector = abs(magnitude - 1.0);
  
  // Scale to 0-100 range (0 = stationary, 100 = very active)
  // You can adjust the multiplier (15) based on calibration tests
  return constrain(movementVector * 15, 0, 100);
}

// ================== INIT ==================
void initSensors() {
  Serial.println("\n🔧 Initializing Sensors...\n");

  // I2C Bus
  Wire.begin(SDA_PIN, SCL_PIN);
  Serial.println("  ✓ I2C Bus initialized");
  delay(100);

  // MAX30100 (Heart Rate + SpO2)
  if (!pox.begin()) {
    Serial.println("  ❌ MAX30100 FAILED - Check wiring!");
  } else {
    pox.setIRLedCurrent(MAX30100_LED_CURR_7_6MA);
    Serial.println("  ✅ MAX30100 OK (Heart Rate + SpO2)");
  }
  delay(100);

  // DHT11 (Room Temperature)
  dht.begin();
  Serial.println("  ✅ DHT11 OK (Room Temp)");
  delay(100);

  // DS18B20 (Body Temperature)
  tempSensors.begin();
  Serial.println("  ✅ DS18B20 OK (Body Temp)");
  delay(100);

  // MPU6050 (Accelerometer - Movement)
  mpu.initialize();
  delay(100);
  if (!mpu.testConnection()) {
    Serial.println("  ❌ MPU6050 FAILED - Check wiring!");
  } else {
    Serial.println("  ✅ MPU6050 OK (Movement)");
  }
  delay(100);
}

// ================== READ FUNCTIONS ==================
void readMAX30100() {
  pox.update();

  if (pox.getHeartRate() > 30 && pox.getHeartRate() < 220) {
    heartRate = pox.getHeartRate();
  }

  if (pox.getSpO2() > 80 && pox.getSpO2() <= 100) {
    spo2 = pox.getSpO2();
  }
}

void readDS18B20() {
  tempSensors.requestTemperatures();
  float temp = tempSensors.getTempCByIndex(0);

  if (temp != DEVICE_DISCONNECTED_C && temp > 20 && temp < 45) {
    bodyTemp = temp;
  }
}

void readDHT11() {
  float t = dht.readTemperature();

  if (!isnan(t)) {
    roomTemp = t;
  }
}

void readMPU6050() {
  int16_t ax, ay, az;
  mpu.getAcceleration(&ax, &ay, &az);

  float x = ax / 16384.0;
  float y = ay / 16384.0;
  float z = az / 16384.0;

  movementScore = calculateMovementScore(x, y, z);
}

// ================== WIFI ==================
void connectWiFi() {
  Serial.println("🌐 Connecting to WiFi...");
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);

  int attempts = 0;
  const int maxAttempts = 20;
  
  while (WiFi.status() != WL_CONNECTED && attempts < maxAttempts) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi Connected!");
    Serial.print("📍 IP: ");
    Serial.println(WiFi.localIP());
    Serial.print("🛜 RSSI: ");
    Serial.println(WiFi.RSSI());  // Signal strength
  } else {
    Serial.println("\n❌ WiFi Failed - Running in offline mode");
    Serial.println("ℹ️ Check your SSID and password in the code");
  }
}

// ================== SEND DATA ==================
void sendTelemetry() {
  // Skip if WiFi disconnected
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("⚠️ WiFi disconnected - skipping send");
    return;
  }

  StaticJsonDocument<300> doc;

  doc["patient_id"] = patientId;
  doc["name"] = patientName;
  doc["heart_rate"] = heartRate;
  doc["spo2"] = spo2;
  doc["body_temp"] = bodyTemp;
  doc["room_temp"] = roomTemp;
  doc["movement_score"] = movementScore;
  doc["state"] = movementScore > 5 ? "ACTIVE" : "REST";

  String jsonData;
  serializeJson(doc, jsonData);

  Serial.println("📤 Sending:");
  Serial.println(jsonData);

  http.begin(wifiClient, serverUrl);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(httpTimeout);

  int code = http.POST(jsonData);

  if (code == 200) {
    Serial.println("✅ HTTP 200 - SUCCESS");
  } else {
    Serial.print("❌ HTTP Error: ");
    Serial.println(code);
  }

  http.end();
}

// ================== SETUP ==================
void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println("\n\n=== SMART HEALTH NODE v1.0 ===");
  Serial.println("Initializing ESP32 Hardware Monitor...\n");

  connectWiFi();
  initSensors();
  
  Serial.println("\n✅ Setup Complete - Starting Data Collection\n");
}

// ================== LOOP ==================
void loop() {
  // Reconnect WiFi if needed
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("⚠️ WiFi lost - reconnecting...");
    connectWiFi();
  }

  // Read all sensors
  readMAX30100();
  readDS18B20();
  readDHT11();
  readMPU6050();

  // Serial Output
  Serial.print("📊 HR: "); Serial.print(heartRate);
  Serial.print(" | SpO2: "); Serial.print(spo2);
  Serial.print(" | BodyTemp: "); Serial.print(bodyTemp);
  Serial.print(" | RoomTemp: "); Serial.print(roomTemp);
  Serial.print(" | Move: "); Serial.println(movementScore);

  // Send data every 2 seconds
  if (millis() - lastReport > 2000) {
    sendTelemetry();
    lastReport = millis();
  }

  delay(200);  // Small delay to prevent overwhelming the CPU
}
