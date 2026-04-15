# ESP32 Hardware Setup Guide

## Required Components

- **ESP32 DevKit V1** - Dual-core microcontroller
- **MAX30100** - Pulse oximeter and heart rate sensor
- **DS18B20** - Waterproof digital temperature sensor
- **DHT11** - Temperature and humidity sensor
- **MPU6050** - 6-axis accelerometer and gyroscope
- **Breadboard** - For prototyping connections
- **Jumper Wires** - For circuit connections
- **USB Micro Cable** - For ESP32 programming

## Wiring Diagram

### MAX30100 (Heart Rate & SpO2)
```
MAX30100 → ESP32
VCC      → 3.3V
GND      → GND
SDA      → GPIO 21 (I2C_SDA)
SCL      → GPIO 22 (I2C_SCL)
INT      → GPIO 19 (optional)
```

### DS18B20 (Body Temperature)
```
DS18B20 → ESP32
VCC (red)     → 3.3V
GND (black)   → GND
DQ (yellow)   → GPIO 22 (1-Wire)
(Add 4.7kΩ pull-up resistor between DQ and VCC)
```

### DHT11 (Room Temperature)
```
DHT11 → ESP32
VCC   → 5V (or 3.3V with level shifter)
GND   → GND
DATA  → GPIO 23
(Add 10kΩ pull-up resistor on DATA pin)
```

### MPU6050 (Accelerometer)
```
MPU6050 → ESP32
VCC     → 3.3V
GND     → GND
SDA     → GPIO 21 (I2C_SDA)
SCL     → GPIO 22 (I2C_SCL)
INT     → GPIO 19 (optional)
```

## Arduino IDE Setup

### 1. Install ESP32 Board Support
- File → Preferences
- Add to Additional Board Manager URLs: `https://dl.espressif.com/dl/package_esp32_index.json`
- Tools → Board Manager → Search "ESP32" → Install

### 2. Select Board
- Tools → Board → ESP32 Arduino → ESP32 Dev Module
- Tools → Port → Select COM port
- Tools → Upload Speed → 921600

### 3. Install Required Libraries
- Sketch → Include Library → Manage Libraries
- Search and install:
  - `MAX30100 lib by oxullo`
  - `DallasTemperature by Miles Burton`
  - `DHT sensor library by Adafruit`
  - `MPU6050 by invensense`
  - `ArduinoJson by Benoit Blanchon`

## Configuration

Edit the Arduino sketch with your settings:

```cpp
const char* ssid = "YOUR_SSID";
const char* password = "YOUR_PASSWORD";
const char* serverUrl = "http://YOUR_SERVER_IP:8000/api/telemetry";
const char* patientId = "PT-8472";
const char* patientName = "Kartik";
```

## Upload

1. Connect ESP32 via USB
2. Select correct port and board
3. Sketch → Upload
4. Monitor serial output: Tools → Serial Monitor (115200 baud)

## Testing

After upload, you should see:
- WiFi connection status
- Sensor initialization messages
- Real-time sensor values
- HTTP response codes from server

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Serial garbage | Check baud rate (115200) |
| Sensor not found | Verify I2C addresses |
| WiFi won't connect | Check SSID and password |
| HTTP errors | Verify server URL and CORS |
| Temperature reads 85°C | DS18B20 disconnected or timing issue |

## Sensor I2C Addresses

- MAX30100: 0x57
- MPU6050: 0x68

Verify with I2C scanner sketch to debug connection issues.
