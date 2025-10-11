import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import InputStage from './components/InputStage';
import TableStage from './components/TableStage';
import RaceStage from './components/RaceStage';
import { Material, Stage } from './types';

function App() {
  const [stage, setStage] = useState<Stage>('input');
  const [materials, setMaterials] = useState<Material[]>([]);

  const handleSearch = (query: string) => {
    // Mock materials data - can be replaced with backend data
    const mockMaterials: Material[] = [
      { name: "Clay Tile", score: 87, color: "#b87333" },
      { name: "Zinc", score: 82, color: "#7f8fa6" },
      { name: "Steel", score: 79, color: "#95a5a6" },
      { name: "Bamboo", score: 76, color: "#a3cb38" },
      { name: "Solar Glass", score: 74, color: "#74b9ff" }
    ];
    
    setMaterials(mockMaterials);
    setStage('table');
  };

  const handleStartRace = () => {
    setStage('race');
  };

  const handleBackToInput = () => {
    setStage('input');
    setMaterials([]);
  };

  return (
    <div className="w-screen h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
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
