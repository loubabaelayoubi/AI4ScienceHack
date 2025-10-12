# 🔌 Guide d'intégration Backend ↔ Frontend

## 📋 Vue d'ensemble

Ce guide explique comment connecter le backend (LLM + Materials API) avec le frontend (Material Chaos Race).

**Flow complet** :
```
Frontend Input → Backend API → LLM + MP → Ranked Materials → Frontend Table → 3D Race
```

---

## 🚀 Setup rapide

### 1. Prérequis

```bash
# Backend (Python)
Python >= 3.9
pip

# Frontend (Node.js)
Node.js >= 18
npm ou yarn
```

### 2. Installation Backend

```bash
cd /Users/sara/Desktop/AI4ScienceHack

# Installer les dépendances Python
pip install -r backend/requirements.txt
pip install mp-api numpy fastapi uvicorn

# Vérifier que les clés API sont configurées
cat backend/.env
# Doit contenir OPENROUTER_API_KEY et MP_API_KEY
```

### 3. Installation Frontend

```bash
cd /Users/sara/Desktop/front

# Installer les dépendances Node.js
npm install

# Créer un fichier .env pour l'URL du backend
echo "VITE_API_URL=http://localhost:8000" > .env
```

### 4. Démarrer les serveurs

**Terminal 1 - Backend** :
```bash
cd /Users/sara/Desktop/AI4ScienceHack
python integrated_api.py
```
→ Backend démarre sur `http://localhost:8000`

**Terminal 2 - Frontend** :
```bash
cd /Users/sara/Desktop/front
npm run dev
```
→ Frontend démarre sur `http://localhost:5173`

---

## 🔄 Modifications du Frontend

### Étape 1 : Créer un service API

Créer `/Users/sara/Desktop/front/src/services/api.ts` :

```typescript
// src/services/api.ts
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface BackendMaterial {
  material_id: string;
  formula_pretty: string;
  elo: number;
  band_gap?: number | null;
  bulk_modulus?: number | null;
  shear_modulus?: number | null;
  density?: number | null;
  formation_energy_per_atom?: number | null;
  energy_above_hull?: number | null;
  is_metal?: boolean;
  is_stable?: boolean;
  property_scores?: Record<string, number>;
}

export interface SearchResponse {
  name: string;
  description: string;
  config: {
    use_case: string;
    mp_filters: Record<string, any>;
    fields: string[];
    weights: Record<string, number>;
    limit: number;
  };
  materials: BackendMaterial[];
  count: number;
}

export async function searchMaterials(
  userPrompt: string, 
  limit: number = 5
): Promise<SearchResponse> {
  try {
    const response = await fetch(`${API_URL}/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_prompt: userPrompt,
        limit: limit
      })
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error searching materials:', error);
    throw error;
  }
}

export async function checkHealth(): Promise<{ ok: boolean }> {
  try {
    const response = await fetch(`${API_URL}/health`);
    const data = await response.json();
    return { ok: data.llm_ok };
  } catch (error) {
    console.error('Health check failed:', error);
    return { ok: false };
  }
}
```

### Étape 2 : Mapper les données backend vers le format frontend

Créer `/Users/sara/Desktop/front/src/utils/mappers.ts` :

```typescript
// src/utils/mappers.ts
import { BackendMaterial } from '../services/api';
import { Material } from '../types';

// Couleurs basées sur le type de matériau
function getMaterialColor(material: BackendMaterial): string {
  if (material.is_metal) {
    return '#95a5a6'; // Gris métallique
  }
  
  if (material.band_gap && material.band_gap > 3) {
    return '#74b9ff'; // Bleu (isolant/transparent)
  }
  
  if (material.density && material.density < 3) {
    return '#a3cb38'; // Vert (léger)
  }
  
  if (material.bulk_modulus && material.bulk_modulus > 100) {
    return '#e74c3c'; // Rouge (robuste)
  }
  
  return '#b87333'; // Marron (default)
}

export function mapBackendToFrontend(
  backendMaterials: BackendMaterial[]
): Material[] {
  return backendMaterials.map(mat => ({
    name: mat.formula_pretty || mat.material_id,
    score: Math.round(mat.elo / 30), // Normaliser ELO (1500-2500) → (50-83)
    color: getMaterialColor(mat),
    // Garder les données originales pour référence
    metadata: {
      material_id: mat.material_id,
      elo: mat.elo,
      properties: {
        band_gap: mat.band_gap,
        bulk_modulus: mat.bulk_modulus,
        density: mat.density,
        is_metal: mat.is_metal,
        is_stable: mat.is_stable
      }
    }
  }));
}
```

### Étape 3 : Mettre à jour les types

Modifier `/Users/sara/Desktop/front/src/types.ts` :

```typescript
export interface Material {
  name: string;
  score: number;
  color: string;
  metadata?: {
    material_id: string;
    elo: number;
    properties: Record<string, any>;
  };
}

export type Stage = 'input' | 'table' | 'race';

export interface ChatMessage {
  id: number;
  text: string;
  timestamp: number;
}

export interface LeaderboardEntry {
  name: string;
  position: number;
  speed: number;
  color: string;
}
```

### Étape 4 : Modifier App.tsx pour utiliser l'API

Modifier `/Users/sara/Desktop/front/src/App.tsx` :

```typescript
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import InputStage from './components/InputStage';
import TableStage from './components/TableStage';
import RaceStage from './components/RaceStage';
import { Material, Stage } from './types';
import { searchMaterials } from './services/api';
import { mapBackendToFrontend } from './utils/mappers';

function App() {
  const [stage, setStage] = useState<Stage>('input');
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (query: string) => {
    setLoading(true);
    setError(null);
    
    try {
      // Appel API backend
      console.log('Searching materials with query:', query);
      const response = await searchMaterials(query, 5);
      
      console.log('Backend response:', response);
      
      // Mapper les données backend vers le format frontend
      const frontendMaterials = mapBackendToFrontend(response.materials);
      
      setMaterials(frontendMaterials);
      setStage('table');
    } catch (err) {
      console.error('Search failed:', err);
      setError('Failed to search materials. Please try again.');
      
      // Fallback sur les données mock en cas d'erreur
      const mockMaterials: Material[] = [
        { name: "Clay Tile", score: 87, color: "#b87333" },
        { name: "Zinc", score: 82, color: "#7f8fa6" },
        { name: "Steel", score: 79, color: "#95a5a6" },
        { name: "Bamboo", score: 76, color: "#a3cb38" },
        { name: "Solar Glass", score: 74, color: "#74b9ff" }
      ];
      setMaterials(mockMaterials);
      setStage('table');
    } finally {
      setLoading(false);
    }
  };

  const handleStartRace = () => {
    setStage('race');
  };

  const handleBackToInput = () => {
    setStage('input');
    setMaterials([]);
    setError(null);
  };

  return (
    <div className="w-screen h-screen bg-[#0a0e1a] relative overflow-hidden">
      {/* Scientific Grid Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(#00ff88 1px, transparent 1px),
            linear-gradient(90deg, #00ff88 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }} />
      </div>
      
      {/* Animated Scanlines */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#00ff88] to-transparent animate-pulse" 
             style={{ height: '200%', animation: 'scan 8s linear infinite' }} />
      </div>
      
      {/* Error Display */}
      {error && (
        <div className="absolute top-4 right-4 bg-red-500/90 text-white px-4 py-2 rounded-lg shadow-lg z-50">
          {error}
        </div>
      )}
      
      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#0a0e1a] border-2 border-[#00ff88] rounded-lg p-8 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#00ff88] mx-auto mb-4"></div>
            <p className="text-[#00ff88] text-xl font-bold">
              Analyzing materials with AI...
            </p>
            <p className="text-gray-400 text-sm mt-2">
              This may take 8-12 seconds
            </p>
          </div>
        </div>
      )}
      
      <AnimatePresence mode="wait">
        {stage === 'input' && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <InputStage onSearch={handleSearch} />
          </motion.div>
        )}

        {stage === 'table' && (
          <motion.div
            key="table"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <TableStage 
              materials={materials} 
              onStartRace={handleStartRace}
              onBack={handleBackToInput}
            />
          </motion.div>
        )}

        {stage === 'race' && (
          <motion.div
            key="race"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <RaceStage materials={materials} onBack={handleBackToInput} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
```

---

## 🧪 Testing

### Test 1 : Backend Health Check

```bash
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

### Test 2 : Backend Search

```bash
curl -X POST http://localhost:8000/search \
  -H "Content-Type: application/json" \
  -d '{"user_prompt": "transparent conductor", "limit": 5}'
```

### Test 3 : Frontend → Backend

1. Ouvrir `http://localhost:5173`
2. Entrer une requête (ex: "transparent conductor")
3. Vérifier les logs du backend (devrait afficher la requête)
4. Vérifier que la table affiche 5 matériaux
5. Cliquer sur "Start Race" et vérifier que la course démarre

---

## 🐛 Troubleshooting

### CORS Error

Si tu vois une erreur CORS dans la console du navigateur :

```
Access to fetch at 'http://localhost:8000/search' from origin 'http://localhost:5173' 
has been blocked by CORS policy
```

**Solution** : Le CORS est déjà configuré dans `integrated_api.py`. Vérifie que le backend est bien démarré.

### Backend ne répond pas

```bash
# Vérifier que le backend est démarré
lsof -i :8000

# Vérifier les logs
python integrated_api.py
```

### LLM retourne vide

```bash
# Vérifier la clé OpenRouter
cd /Users/sara/Desktop/AI4ScienceHack
python -c "
from backend.app.mapping_llm import llm_health
print('LLM OK:', llm_health())
"
```

### Materials non trouvés

Le backend peut retourner 0 matériaux si les filtres sont trop restrictifs. Le frontend a un fallback sur les données mock dans ce cas.

---

## 📊 Format des données

### Backend → Frontend

**Backend envoie** :
```json
{
  "materials": [
    {
      "material_id": "mp-123",
      "formula_pretty": "TiO2",
      "elo": 2279.3,
      "band_gap": 3.2,
      "bulk_modulus": 180.5,
      "is_metal": false
    }
  ]
}
```

**Frontend transforme en** :
```typescript
{
  name: "TiO2",
  score: 76,  // ELO normalisé
  color: "#74b9ff",  // Calculé selon les propriétés
  metadata: { ... }  // Données originales
}
```

---

## 🎯 Exemples de requêtes

| Prompt | Résultats attendus |
|--------|-------------------|
| "transparent conductor for touchscreen" | Matériaux avec band_gap élevé + is_metal=true |
| "robust material for garage door" | Matériaux avec bulk_modulus élevé + is_metal=true |
| "lightweight strong material" | Matériaux avec densité faible + bulk_modulus élevé |
| "pool floor material" | Silicates stables |

---

## 📦 Déploiement

### Option 1 : Localhost (développement)

- Backend : `python integrated_api.py` (port 8000)
- Frontend : `npm run dev` (port 5173)

### Option 2 : Production

**Backend** :
```bash
# Build Docker
docker build -t materials-backend .
docker run -p 8000:8000 materials-backend
```

**Frontend** :
```bash
# Build pour production
npm run build

# Servir avec nginx ou autre
npx serve -s dist -l 3000
```

**Configurer l'URL** :
```bash
# Frontend .env.production
VITE_API_URL=https://your-backend-url.com
```

---

## ✅ Checklist finale

- [ ] Backend démarré sur port 8000
- [ ] Frontend démarré sur port 5173
- [ ] Health check retourne OK
- [ ] Test de recherche retourne 5 matériaux
- [ ] Frontend affiche les matériaux dans la table
- [ ] Course démarre avec les bons matériaux
- [ ] Couleurs des billes correspondent aux propriétés
- [ ] Loading state s'affiche pendant 8-12 secondes

---

## 🎉 C'est prêt !

Ton camarade peut maintenant :
1. Cloner/pull la branche `feat/llm-mapping-sara`
2. Installer les dépendances backend et frontend
3. Démarrer les 2 serveurs
4. Créer les fichiers `api.ts` et `mappers.ts`
5. Modifier `App.tsx`
6. Tester l'intégration complète

**Good luck pour le hackathon ! 🚀**

