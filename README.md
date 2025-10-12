# 🧪 Materials Battle Arena - Backend API

## 📋 Vue d'ensemble

Ce backend transforme un **prompt en langage naturel** en une **liste de matériaux classés** via :
1. **LLM (Qwen)** : Convertit le prompt en configuration JSON structurée
2. **Materials Project API** : Récupère les matériaux correspondants
3. **Système ELO** : Classe les matériaux par pertinence

**Pipeline complet** : `Prompt → LLM → JSON → API MP → Ranking ELO → Top K matériaux`

---

## 🚀 Installation rapide

### 1. Prérequis
```bash
python >= 3.9
pip
```

### 2. Installation des dépendances
```bash
cd /Users/sara/Desktop/AI4ScienceHack
pip install -r backend/requirements.txt
pip install mp-api numpy
```

### 3. Configuration des clés API

Copie le fichier d'environnement :
```bash
cp backend/.env.example backend/.env
```

Édite `backend/.env` et ajoute tes clés :
```bash
# LLM Provider (OpenRouter recommended)
LLM_PROVIDER=openrouter
OPENROUTER_API_KEY=sk-or-v1-VOTRE_CLE_ICI
OPENROUTER_MODEL=qwen/qwen-2.5-72b-instruct

# Materials Project API
MP_API_KEY=VOTRE_CLE_MP_ICI
```

**Note** : La clé OpenRouter est déjà configurée dans le code actuel. La clé MP est aussi présente.

---

## 🔌 API REST pour le Frontend

### Démarrer le serveur API

```bash
cd /Users/sara/Desktop/AI4ScienceHack
python integrated_api.py
```

Le serveur démarre sur **http://localhost:8000**

Documentation interactive : **http://localhost:8000/docs**

---

## 📡 Endpoints disponibles

### 1. **Health Check**
```http
GET /health
```

**Réponse** :
```json
{
  "status": "healthy",
  "service": "Materials Battle Arena Integrated API",
  "llm_ok": true
}
```

---

### 2. **Recherche de matériaux (Raw)** ⭐ **PRINCIPAL**
```http
POST /search
Content-Type: application/json

{
  "user_prompt": "I need a transparent material for a phone screen",
  "limit": 5
}
```

**Réponse** :
```json
{
  "name": "Transparent Material For A Phone Screen",
  "description": "Materials for: I need a transparent material for a phone screen",
  "config": {
    "use_case": "transparent_material_for_phone_screen",
  "mp_filters": {
      "energy_above_hull": [null, 0.1],
    "is_stable": true,
      "is_metal": false
    },
    "fields": ["material_id", "formula_pretty", "band_gap", "bulk_modulus", ...],
    "weights": {
      "band_gap": 0.6,
      "bulk_modulus": 0.4
    },
    "limit": 5
  },
  "materials": [
    {
      "material_id": "mp-23158",
      "formula_pretty": "He",
      "elo": 2279.3,
      "band_gap": 17.64,
      "bulk_modulus": null,
      "property_scores": {
        "band_gap": 0.98
      }
    },
    ...
  ],
  "count": 5
}
```

---

### 3. **Recherche formatée pour frontend**
```http
POST /search/formatted
Content-Type: application/json

{
  "user_prompt": "Find a robust material for aerospace",
  "limit": 10
}
```

**Réponse** :
```json
{
  "use_case": "Robust Material For Aerospace",
  "count": 10,
  "materials": [
    {
      "material_id": "mp-123",
      "formula_pretty": "Ti3Al",
      "elo": 2156.7,
      "Strength": 85.2,
      "Endurance": 72.1,
      "Stability": 95.3,
      "bulk_modulus": 180.5,
      "shear_modulus": 95.2
    },
    ...
  ]
}
```

---

## 🧩 Intégration Frontend

### Exemple avec fetch (JavaScript/React)

```javascript
// Configuration
const API_URL = "http://localhost:8000";

// Fonction de recherche
async function searchMaterials(userPrompt, limit = 5) {
  try {
    const response = await fetch(`${API_URL}/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_prompt: userPrompt,
        limit: limit
      })
    });
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error searching materials:", error);
    throw error;
  }
}

// Utilisation
const result = await searchMaterials("I need a conductive material", 5);
console.log(`Found ${result.count} materials`);
console.log(`Top material: ${result.materials[0].formula_pretty}`);
```

### Exemple avec axios

```javascript
import axios from 'axios';

const searchMaterials = async (userPrompt, limit = 5) => {
  const response = await axios.post('http://localhost:8000/search', {
    user_prompt: userPrompt,
    limit: limit
  });
  return response.data;
};

// Utilisation
const result = await searchMaterials("Transparent conductor for touchscreen", 5);
```

---

## 📊 Structure des données retournées

### Format du matériau

Chaque matériau dans `materials` contient :

| Champ | Type | Description |
|-------|------|-------------|
| `material_id` | string | ID Materials Project (ex: "mp-123") |
| `formula_pretty` | string | Formule chimique (ex: "TiO2") |
| `elo` | float | Score ELO (1500 = moyen, >2000 = excellent) |
| `band_gap` | float/null | Band gap en eV (pour transparence) |
| `bulk_modulus` | float/null | Module de compressibilité en GPa (robustesse) |
| `shear_modulus` | float/null | Module de cisaillement en GPa |
| `density` | float/null | Densité en g/cm³ |
| `formation_energy_per_atom` | float/null | Énergie de formation (stabilité) |
| `energy_above_hull` | float/null | Stabilité thermodynamique (plus petit = plus stable) |
| `is_metal` | bool | Conducteur métallique |
| `is_stable` | bool | Stable thermodynamiquement |
| `property_scores` | object | Scores normalisés [0-1] pour chaque propriété |

---

## 🛠️ Tests en local

### Test CLI rapide

```bash
python -c "
from integrated_arena import IntegratedMaterialsArena

arena = IntegratedMaterialsArena()
result = arena.search_materials('Find a lightweight strong material', limit=5)

print(f'Found {result[\"count\"]} materials')
for mat in result['materials']:
    print(f'  - {mat[\"formula_pretty\"]} (ELO: {mat[\"elo\"]})')
"
```

### Test avec curl

```bash
# Health check
curl http://localhost:8000/health

# Recherche de matériaux
curl -X POST http://localhost:8000/search \
  -H "Content-Type: application/json" \
  -d '{
    "user_prompt": "I need a transparent conductive material",
    "limit": 5
  }'
```

---

## 📁 Structure du projet

```
AI4ScienceHack/
├── backend/
│   ├── app/
│   │   ├── __init__.py           # Charge les variables d'environnement
│   │   ├── mapping.py            # Pipeline principal LLM
│   │   ├── mapping_llm.py        # Client LLM (OpenRouter)
│   │   ├── mapping_normalize.py  # Normalisation des données
│   │   ├── mapping_schema.py     # Validation Pydantic
│   │   └── main.py               # API FastAPI (mapping seul)
│   ├── tests/                    # Tests unitaires
│   ├── .env                      # Clés API (NE PAS COMMIT)
│   ├── .env.example              # Template de config
│   ├── requirements.txt          # Dépendances backend
│   └── README.md                 # Doc backend détaillée
│
├── src/
│   └── material_arena.py         # Query MP API + Ranking ELO
│
├── integrated_arena.py           # Pipeline complet (LLM + Arena)
├── integrated_api.py             # 🔥 API REST PRINCIPALE (à utiliser)
├── test_integration.py           # Tests d'intégration
├── quickstart_integrated.py      # Script interactif
└── README.md                     # 📄 Ce fichier
```

---

## 🔧 Configuration avancée

### Variables d'environnement disponibles

```bash
# LLM Provider
LLM_PROVIDER=openrouter              # Options: ollama, openrouter, together
OPENROUTER_API_KEY=sk-or-v1-...     # Clé OpenRouter
OPENROUTER_MODEL=qwen/qwen-2.5-72b-instruct

# Materials Project
MP_API_KEY=your_mp_key_here          # Clé Materials Project API

# Ollama (si utilisé)
LLM_ENDPOINT=http://localhost:11434
LLM_MODEL=qwen2.5:7b-instruct

# Together AI (si utilisé)
TOGETHER_API_KEY=...
TOGETHER_MODEL=Qwen/Qwen2.5-72B-Instruct
```

---

## ⚡ Performance et optimisations

### Temps de réponse typique
- **Génération LLM** : ~1-2 secondes
- **Query Materials Project** : ~5-7 secondes (selon nb de matériaux)
- **Ranking ELO** : ~1-2 secondes
- **TOTAL** : ~8-12 secondes

### Optimisations appliquées
1. **Pré-filtrage intelligent** : Limite à 500 matériaux avant ELO (évite O(n²) sur 17K+ matériaux)
2. **Caching possible** : Les requêtes identiques peuvent être cachées côté frontend
3. **Limit paramétrable** : Ajuster selon les besoins (5-10 recommandé)

---

## 🐛 Debugging

### Le serveur ne démarre pas
```bash
# Vérifier que les dépendances sont installées
pip install -r backend/requirements.txt
pip install mp-api numpy fastapi uvicorn

# Vérifier le port
lsof -i :8000  # Tuer le processus si nécessaire
```

### LLM retourne des erreurs
```bash
# Vérifier que la clé API est valide
python -c "
from backend.app.mapping_llm import llm_health
print('LLM OK:', llm_health())
"
```

### Materials Project API errors
```bash
# Vérifier la clé MP
python -c "
from mp_api.client import MPRester
with MPRester('VOTRE_CLE') as mpr:
    docs = mpr.materials.summary.search(elements=['Si'], limit=1)
    print('MP API OK:', len(docs) > 0)
"
```

---

## 🚦 CORS pour le frontend

Le serveur API a déjà le CORS activé pour tous les origins (`allow_origins=["*"]`).

Pour la production, modifie `integrated_api.py` ligne 38 :
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://votre-frontend.com"],  # Spécifier les origins autorisés
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## 📦 Déploiement (Production)

### Option 1 : Docker (recommandé)

Crée un `Dockerfile` :
```dockerfile
FROM python:3.9-slim

WORKDIR /app
COPY . /app

RUN pip install --no-cache-dir -r backend/requirements.txt mp-api numpy fastapi uvicorn

EXPOSE 8000

CMD ["python", "integrated_api.py"]
```

Build et run :
```bash
docker build -t materials-arena-backend .
docker run -p 8000:8000 --env-file backend/.env materials-arena-backend
```

### Option 2 : Cloud (Railway, Render, etc.)

1. Push ton code sur GitHub
2. Crée un nouveau service
3. Configure les variables d'environnement depuis `backend/.env`
4. Set start command : `python integrated_api.py`

---

## 📞 Contact & Support

**Branch** : `yassine` (branche actuelle - Sara's work)

**Issues** : Si problème, check :
1. Les logs du serveur (`python integrated_api.py`)
2. Les clés API dans `backend/.env`
3. La connexion internet (pour LLM et MP API)

**Test rapide complet** :
```bash
python integrated_api.py
# Dans un autre terminal :
curl -X POST http://localhost:8000/search \
  -H "Content-Type: application/json" \
  -d '{"user_prompt": "test", "limit": 3}'
```

---

## ✅ Checklist d'intégration

- [ ] Backend installé (`pip install ...`)
- [ ] Clés API configurées dans `backend/.env`
- [ ] Serveur démarré (`python integrated_api.py`)
- [ ] Test health check : `GET /health` → 200 OK
- [ ] Test search : `POST /search` avec prompt → retourne materials
- [ ] Frontend peut faire fetch vers `http://localhost:8000/search`
- [ ] Affichage des 5 matériaux dans le frontend

---

## 🎯 Exemple d'intégration complète (React)

```jsx
import React, { useState } from 'react';

function MaterialSearch() {
  const [prompt, setPrompt] = useState('');
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);

  const searchMaterials = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_prompt: prompt, limit: 5 })
      });
      const data = await response.json();
      setMaterials(data.materials);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <input
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Describe your material needs..."
      />
      <button onClick={searchMaterials} disabled={loading}>
        {loading ? 'Searching...' : 'Search Materials'}
      </button>
      
      <div>
        {materials.map((mat, idx) => (
          <div key={mat.material_id}>
            <h3>#{idx + 1}: {mat.formula_pretty}</h3>
            <p>ELO: {mat.elo}</p>
            <p>Material ID: {mat.material_id}</p>
            {mat.band_gap && <p>Band Gap: {mat.band_gap} eV</p>}
            {mat.bulk_modulus && <p>Bulk Modulus: {mat.bulk_modulus} GPa</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default MaterialSearch;
```

---

**🎉 Backend prêt pour le hackathon ! Good luck ! 🚀**
