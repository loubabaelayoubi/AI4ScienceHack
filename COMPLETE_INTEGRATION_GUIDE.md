# 🎯 Guide d'intégration complet Backend ↔ Frontend

## ✅ Configuration terminée

### 📁 Fichiers créés

**Frontend** :
- ✅ `/Users/sara/Desktop/front/src/services/api.ts` - Service API pour communiquer avec le backend
- ✅ `/Users/sara/Desktop/front/src/utils/mappers.ts` - Mapping des données backend → frontend
- ✅ `/Users/sara/Desktop/front/src/types.ts` - Types TypeScript mis à jour
- ✅ `/Users/sara/Desktop/front/src/App.tsx` - App principale avec intégration API
- ✅ `/Users/sara/Desktop/front/.env` - Configuration de l'URL du backend

**Backend** :
- ✅ Backend déjà configuré avec `integrated_api.py`

---

## 🚀 Démarrage en 3 étapes

### Étape 1 : Démarrer le Backend

```bash
# Terminal 1
cd /Users/sara/Desktop/AI4ScienceHack
python integrated_api.py
```

Vous devriez voir :
```
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### Étape 2 : Vérifier le Backend

```bash
# Terminal 2
curl http://localhost:8000/health
```

Devrait retourner :
```json
{
  "status": "healthy",
  "service": "Materials Battle Arena Integrated API",
  "llm_ok": true
}
```

### Étape 3 : Démarrer le Frontend

```bash
# Terminal 2 (ou 3)
cd /Users/sara/Desktop/front

# Charger nvm et Node.js
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm use 20

# Démarrer Vite
npm run dev
```

Frontend disponible sur : **http://localhost:5173**

---

## 🔄 Flow complet de données

```
┌─────────────────────────────────────────────────────────────────┐
│                     1. USER INPUT                               │
│   Frontend (http://localhost:5173)                             │
│   User entre: "Find transparent conductor for touchscreen"     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                  2. API CALL TO BACKEND                         │
│   POST http://localhost:8000/search                             │
│   Body: {                                                       │
│     "user_prompt": "Find transparent conductor...",            │
│     "limit": 5                                                  │
│   }                                                             │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│              3. BACKEND PROCESSING (~8-12 sec)                  │
│                                                                 │
│   A) LLM (OpenRouter/Qwen) génère JSON config:                │
│      {                                                          │
│        "mp_filters": {                                          │
│          "band_gap": [1.5, null],  // transparent              │
│          "is_metal": false,                                     │
│          "is_stable": true                                      │
│        },                                                       │
│        "weights": {                                             │
│          "band_gap": 0.5,                                       │
│          "formation_energy": -0.3                               │
│        }                                                        │
│      }                                                          │
│                                                                 │
│   B) Materials Project API query avec filtres                  │
│      → Récupère ~15,000+ matériaux                            │
│                                                                 │
│   C) Pré-filtrage intelligent                                  │
│      → Garde top 500 par score de base                        │
│                                                                 │
│   D) Tournoi ELO                                               │
│      → Classe les 500 matériaux par pertinence                │
│                                                                 │
│   E) Retourne top 5                                            │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                  4. BACKEND RESPONSE                            │
│   {                                                             │
│     "name": "Transparent Conductor...",                        │
│     "materials": [                                              │
│       {                                                         │
│         "material_id": "mp-123",                               │
│         "formula_pretty": "YF3",                               │
│         "elo": 2279.3,                                          │
│         "band_gap": 5.2,                                        │
│         "bulk_modulus": 85.3,                                   │
│         "is_metal": false,                                      │
│         "property_scores": { "band_gap": 0.92 }                │
│       },                                                        │
│       ...  // 4 autres matériaux                               │
│     ],                                                          │
│     "count": 5                                                  │
│   }                                                             │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│              5. FRONTEND MAPPING                                │
│   src/utils/mappers.ts transforme:                             │
│                                                                 │
│   Backend Material → Frontend Material                         │
│   {                          {                                  │
│     formula_pretty: "YF3",    name: "YF3",                     │
│     elo: 2279.3,       →      score: 76,  // ELO/30           │
│     is_metal: false,          color: "#74b9ff",  // Bleu       │
│     band_gap: 5.2,            metadata: { ... }                │
│     ...                      }                                  │
│   }                                                             │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                  6. TABLE DISPLAY                               │
│   Frontend affiche tableau avec 5 matériaux:                   │
│   ┌──────┬─────────┬───────┬────────────┐                     │
│   │ Rank │ Material│ Score │ Color      │                     │
│   ├──────┼─────────┼───────┼────────────┤                     │
│   │  1   │  YF3    │  76   │  🔵 Bleu  │                     │
│   │  2   │  TbF3   │  75   │  🔵 Bleu  │                     │
│   │  3   │  SmF3   │  74   │  🟢 Vert  │                     │
│   │  4   │  ThF4   │  73   │  🔴 Rouge │                     │
│   │  5   │  YbF3   │  72   │  🟡 Orange│                     │
│   └──────┴─────────┴───────┴────────────┘                     │
│                                                                 │
│   User clique "Start Race" →                                  │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                  7. 3D RACE VISUALIZATION                       │
│   RaceStage.tsx crée 5 billes 3D avec:                        │
│   - Nom du matériau                                            │
│   - Score (vitesse initiale)                                   │
│   - Couleur (basée sur propriétés)                            │
│   - Métadonnées (pour tooltips)                               │
│                                                                 │
│   🏁 Course chaos avec physics Three.js/Cannon.js!            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🧪 Tests de l'intégration

### Test 1 : Backend Health Check

```bash
curl http://localhost:8000/health
```

**Attendu** : `{"status": "healthy", "llm_ok": true}`

---

### Test 2 : Backend Search

```bash
curl -X POST http://localhost:8000/search \
  -H "Content-Type: application/json" \
  -d '{
    "user_prompt": "transparent conductor",
    "limit": 5
  }'
```

**Attendu** : JSON avec 5 matériaux, chacun ayant `material_id`, `formula_pretty`, `elo`, etc.

---

### Test 3 : Frontend → Backend (Manuel)

1. Ouvre **http://localhost:5173** dans le navigateur
2. Ouvre la console développeur (F12)
3. Entre une requête : `"Find a transparent material for phone screen"`
4. Clique "Search"

**Console logs attendus** :
```
🚀 Starting material search for: Find a transparent material for phone screen
🔍 Calling backend API: http://localhost:8000/search
📝 Prompt: Find a transparent material for phone screen
✅ Backend response: {name: "...", materials: [...], count: 5}
📦 Received response: ...
🎨 Mapped to frontend format: [{name: "...", score: 76, color: "..."}]
```

5. Table devrait afficher 5 matériaux
6. Clique "Start Race"
7. Course 3D démarre avec les 5 matériaux

---

## 🎨 Code de mapping expliqué

### Backend → Frontend

**Backend envoie** (exemple) :
```json
{
  "material_id": "mp-12345",
  "formula_pretty": "YF3",
  "elo": 2279.3,
  "band_gap": 5.2,
  "bulk_modulus": 85.3,
  "density": 2.1,
  "is_metal": false,
  "is_stable": true
}
```

**Frontend transforme en** :
```typescript
{
  name: "YF3",                    // formula_pretty
  score: 76,                      // elo / 30 (normalisé 50-100)
  color: "#74b9ff",               // Bleu (band_gap > 3)
  metadata: {
    material_id: "mp-12345",
    elo: 2279.3,
    properties: {
      band_gap: 5.2,
      bulk_modulus: 85.3,
      density: 2.1,
      is_metal: false,
      is_stable: true
    }
  }
}
```

### Logique de couleur

```typescript
if (is_metal) → "#95a5a6"              // Gris métallique
else if (band_gap > 3) → "#74b9ff"     // Bleu (transparent)
else if (density < 3) → "#a3cb38"      // Vert (léger)
else if (bulk_modulus > 100) → "#e74c3c"  // Rouge (robuste)
else if (energy_above_hull < 0.05) → "#f39c12"  // Orange (stable)
else → "#b87333"                       // Marron (default)
```

---

## 🐛 Troubleshooting

### ❌ "Failed to search materials"

**Problème** : Backend non accessible

**Solution** :
1. Vérifie que le backend tourne : `lsof -i :8000`
2. Vérifie les logs du backend
3. Test health check : `curl http://localhost:8000/health`

---

### ❌ CORS Error

**Problème** : 
```
Access to fetch at 'http://localhost:8000/search' from origin 'http://localhost:5173' 
has been blocked by CORS policy
```

**Solution** : Le CORS est déjà configuré dans `integrated_api.py` (ligne 38). Redémarre le backend.

---

### ❌ "LLM not OK"

**Problème** : LLM health check retourne `false`

**Solution** :
```bash
# Vérifie la clé OpenRouter
cat /Users/sara/Desktop/AI4ScienceHack/backend/.env | grep OPENROUTER

# Test manuel
cd /Users/sara/Desktop/AI4ScienceHack
python -c "
from backend.app.mapping_llm import llm_health
print('LLM OK:', llm_health())
"
```

---

### ❌ TypeScript errors

**Problème** : Erreurs de compilation TypeScript

**Solution** :
```bash
cd /Users/sara/Desktop/front
npm run build  # Compile et montre les erreurs
```

---

## 📊 Exemples de requêtes

| Prompt | Matériaux attendus | Couleurs |
|--------|-------------------|----------|
| "transparent conductor for touchscreen" | YF₃, TbF₃, SmF₃ (band gap élevé) | 🔵 Bleu |
| "robust material for garage door" | Ti, Fe, Steel (bulk modulus élevé) | 🔴 Rouge, ⚪ Gris |
| "lightweight strong material" | Be, Li, Al (densité faible) | 🟢 Vert |
| "stable material for battery" | LiCoO₂, LiFePO₄ (stable) | 🟡 Orange |

---

## ✅ Checklist finale

- [ ] **Backend installé** : `pip install -r backend/requirements.txt mp-api numpy`
- [ ] **Frontend installé** : `npm install` (déjà fait avec nvm + node 20)
- [ ] **Backend démarré** : `python integrated_api.py` → port 8000
- [ ] **Backend health OK** : `curl http://localhost:8000/health` → `{"llm_ok": true}`
- [ ] **Frontend démarré** : `npm run dev` → port 5173
- [ ] **Console ouverte** : F12 dans le navigateur
- [ ] **Test search** : Entre un prompt → Voir logs console
- [ ] **Table affichée** : 5 matériaux avec nom, score, couleur
- [ ] **Race démarre** : Clique "Start Race" → 3D course avec 5 billes
- [ ] **Couleurs correctes** : Les billes ont les bonnes couleurs selon propriétés

---

## 🎉 C'est prêt !

L'intégration complète backend ↔ frontend est terminée !

**Flow complet** :
1. ✅ User prompt dans frontend
2. ✅ API call au backend (8-12 sec)
3. ✅ LLM génère config JSON
4. ✅ Materials Project query + ranking ELO
5. ✅ Top 5 matériaux retournés
6. ✅ Mapping backend → frontend
7. ✅ Affichage tableau
8. ✅ Course 3D avec les vrais matériaux !

**Test maintenant** :
```bash
# Terminal 1
cd /Users/sara/Desktop/AI4ScienceHack && python integrated_api.py

# Terminal 2
cd /Users/sara/Desktop/front
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" && nvm use 20
npm run dev

# Ouvre http://localhost:5173 dans le navigateur !
```

**Good luck pour le hackathon ! 🚀🎮**

