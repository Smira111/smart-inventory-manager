#!/bin/bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "============================================="
echo "   Smart Grocery List & Inventory Manager"
echo "============================================="

# ── Backend ───────────────────────────────────────
echo ""
echo "[1/2] Starting Backend (Flask → :5000)..."
cd "$DIR/smartgrocery/backend"
pip install -r requirements.txt -q
python app.py &
BACKEND_PID=$!
echo "      PID $BACKEND_PID — waiting for startup..."
sleep 3

# ── Frontend ──────────────────────────────────────
echo "[2/2] Starting Frontend (Vite React → :5173)..."
cd "$DIR/smartgrocery/frontend"
npm install --silent
npm run dev &
FRONTEND_PID=$!

echo ""
echo "============================================="
echo "  Backend  → http://localhost:5000"
echo "  Frontend → http://localhost:5173   ← Open this"
echo "============================================="
echo "  Register a new account to get started!"
echo "  Ctrl+C to stop both servers."
echo "============================================="

trap "echo ''; echo 'Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT
wait
