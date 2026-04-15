#!/bin/bash

set -e

echo "=========================================="
echo "Smart Health Monitoring System - Setup"
echo "=========================================="
echo ""

if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 not found. Please install Python 3.9+"
    exit 1
fi

echo "✓ Python found: $(python3 --version)"
echo ""

echo "Setting up backend..."
echo ""

cd backend

if [ ! -f "requirements.txt" ]; then
    echo "Error: requirements.txt not found"
    exit 1
fi

echo "[1/4] Creating virtual environment..."
python3 -m venv venv

echo "[2/4] Activating virtual environment..."
source venv/Scripts/activate 2>/dev/null || source venv/bin/activate

echo "[3/4] Installing dependencies..."
pip install --upgrade pip --quiet
pip install -r requirements.txt --quiet

echo "[4/4] Generating synthetic training data and training model..."
python3 data_generator.py
echo ""
python3 model_pipeline.py

echo ""
echo "=========================================="
echo "Backend setup complete!"
echo "=========================================="
echo ""
echo "To start the backend, run:"
echo "  cd backend"
echo "  source venv/bin/activate  # or venv\\Scripts\\activate on Windows"
echo "  uvicorn main:app --host 0.0.0.0 --port 8000 --reload"
echo ""
echo "API will be available at: http://localhost:8000"
echo "Interactive docs: http://localhost:8000/docs"
echo ""

cd ..

echo "Setting up frontend..."
echo ""

if ! command -v npm &> /dev/null; then
    echo "Warning: npm not found. Please install Node.js and npm"
    echo "Visit: https://nodejs.org/"
    exit 1
fi

echo "✓ Node found: $(node --version)"
echo "✓ NPM found: $(npm --version)"
echo ""

echo "[1/2] Installing Node dependencies..."
npm install --silent

echo "[2/2] Frontend ready!"
echo ""

echo "=========================================="
echo "Frontend setup complete!"
echo "=========================================="
echo ""
echo "To start the frontend, run:"
echo "  npm run dev"
echo ""
echo "Dashboard will be available at: http://localhost:5173"
echo ""

echo "=========================================="
echo "NEXT STEPS"
echo "=========================================="
echo ""
echo "1. Terminal 1 - Start Backend:"
echo "   cd backend && source venv/bin/activate && uvicorn main:app --reload"
echo ""
echo "2. Terminal 2 - Start Frontend:"
echo "   npm run dev"
echo ""
echo "3. Terminal 3 (Optional) - Deploy ESP32:"
echo "   - Edit hardware/esp32_health_monitor.ino with your WiFi credentials"
echo "   - Upload to ESP32 via Arduino IDE"
echo ""
echo "4. Open Dashboard:"
echo "   http://localhost:5173"
echo ""
echo "Mock data will display immediately. Real data from ESP32 when connected."
echo ""
