# 🎯 START HERE - Materials Battle Arena

## 🚀 Quick Start (2 commandes)

### Option 1 : Script automatique

```bash
# Démarre le backend
cd /Users/sara/Desktop/AI4ScienceHack
./start_all.sh

# Dans un AUTRE terminal, démarre le frontend
cd /Users/sara/Desktop/front
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" && nvm use 20
npm run dev

# Ouvre http://localhost:5173 dans ton navigateur !
```

### Option 2 : Manuel

**Terminal 1 - Backend** :
```bash
cd /Users/sara/Desktop/AI4ScienceHack
python integrated_api.py
```

**Terminal 2 - Frontend** :
```bash
cd /Users/sara/Desktop/front
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" && nvm use 20
npm run dev
```

**Navigateur** : http://localhost:5173

---

## 🎮 Comment utiliser

1. **Entre un prompt** : "Find a transparent conductor for touchscreen"
2. **Attends 8-12 secondes** : L'IA analyse ta requête
3. **Vois les résultats** : 5 matériaux classés dans un tableau
4. **Lance la course** : Clique "Start Race" pour voir la bataille 3D !

---

## 📊 Ce qui se passe en coulisse

```
Ton prompt
    ↓
🧠 LLM (Qwen) génère une config JSON
    ↓
📡 Materials Project API (150k+ matériaux)
    ↓
⚔️  Tournoi ELO (ranking)
    ↓
🏆 Top 5 matériaux
    ↓
🎨 Course 3D chaos !
```

---

## 📁 Documentation complète

- **`README.md`** - API Backend & intégration
- **`FRONTEND_INTEGRATION.md`** - Guide détaillé frontend ↔ backend
- **`COMPLETE_INTEGRATION_GUIDE.md`** - Flow complet avec exemples
- **`README_MAIN.md`** - Vue d'ensemble du système

---

## ✅ Vérification rapide

```bash
# Backend OK ?
curl http://localhost:8000/health

# Frontend OK ?
curl http://localhost:5173

# Test API
curl -X POST http://localhost:8000/search \
  -H "Content-Type: application/json" \
  -d '{"user_prompt": "test", "limit": 3}'
```

---

## 🎯 URLs importantes

- **Frontend** : http://localhost:5173
- **Backend API** : http://localhost:8000
- **API Docs** : http://localhost:8000/docs
- **Health Check** : http://localhost:8000/health

---

## 🐛 Problème ?

### Backend ne démarre pas
```bash
# Vérifie les dépendances
cd /Users/sara/Desktop/AI4ScienceHack
pip install -r backend/requirements.txt mp-api numpy fastapi uvicorn
```

### Frontend ne démarre pas
```bash
# Vérifie Node.js
cd /Users/sara/Desktop/front
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm use 20
npm install
```

### Port déjà utilisé
```bash
# Backend (port 8000)
lsof -i :8000 | grep LISTEN | awk '{print $2}' | xargs kill

# Frontend (port 5173)
lsof -i :5173 | grep LISTEN | awk '{print $2}' | xargs kill
```

---

## 🎉 C'est parti !

**Tout est configuré et prêt à utiliser !**

L'intégration complète Backend ↔ Frontend fonctionne :
- ✅ LLM génère les configs
- ✅ Materials Project API query
- ✅ ELO ranking system
- ✅ Frontend affiche les résultats
- ✅ Course 3D avec vrais matériaux

**Good luck pour le hackathon ! 🚀🎮**

---

**Branch** : `feat/llm-mapping-sara`  
**Contact** : Sara (backend + intégration)
