#!/bin/bash

echo "🚀 Starting Materials Battle Arena - Complete System"
echo "=================================================="
echo ""

# Couleurs
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Démarrer le backend
echo -e "${BLUE}📡 Starting Backend API...${NC}"
cd /Users/sara/Desktop/AI4ScienceHack
python integrated_api.py > backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend started with PID: $BACKEND_PID"

# Attendre que le backend soit prêt
echo "Waiting for backend to start..."
for i in {1..15}; do
    if curl -s http://localhost:8000/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend is ready!${NC}"
        break
    fi
    echo -n "."
    sleep 1
done

# Vérifier le health check
echo ""
echo "Testing backend health:"
curl -s http://localhost:8000/health | python3 -m json.tool || echo "Backend health check failed"

echo ""
echo "=================================================="
echo -e "${GREEN}✅ Backend running on http://localhost:8000${NC}"
echo "   - Health check: http://localhost:8000/health"
echo "   - API docs: http://localhost:8000/docs"
echo "   - Logs: tail -f /Users/sara/Desktop/AI4ScienceHack/backend.log"
echo ""

# 2. Instructions pour le frontend
echo -e "${YELLOW}📱 To start the Frontend:${NC}"
echo ""
echo "Open a NEW terminal and run:"
echo "  cd /Users/sara/Desktop/front"
echo "  export NVM_DIR=\"\$HOME/.nvm\" && [ -s \"\$NVM_DIR/nvm.sh\" ] && \\. \"\$NVM_DIR/nvm.sh\""
echo "  nvm use 20"
echo "  npm run dev"
echo ""
echo -e "${GREEN}Then open http://localhost:5173 in your browser!${NC}"
echo ""
echo "=================================================="
echo ""
echo "To stop the backend: kill $BACKEND_PID"
echo ""

