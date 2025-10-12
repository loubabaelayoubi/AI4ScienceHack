# 🚀 Materials Battle Arena - Quick Start

## Pour démarrer l'API Backend

```bash
# Installation
cd backend
pip install -r requirements.txt

# Configuration (copier et éditer .env)
cp .env.example .env
# Éditer backend/.env avec tes clés API

# Démarrer le serveur
cd ..
python backend/start_api.py
```

L'API sera disponible sur : **http://localhost:8000**

Documentation : **http://localhost:8000/docs**

---

## Pour le Frontend

L'endpoint principal est :

```
POST http://localhost:8000/search
Content-Type: application/json

{
  "prompt": "I need a transparent conductive material",
  "limit": 5
}
```

**Voir le README complet** : [README.md](./README.md)

---

## Structure du projet

```
backend/           ← Tout le code backend est ici
  ├── app/         ← LLM mapping
  ├── arena/       ← Materials Project + ELO
  ├── api/         ← API REST
  └── start_api.py ← Script de démarrage

docs/              ← Documentation générale
examples/          ← Exemples de configs
src/               ← Ancienne structure (à migrer)
```

---

**Branch actuelle** : `feat/llm-mapping-sara`
