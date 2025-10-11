import { motion, AnimatePresence } from 'framer-motion';
import { Material } from '../types';
import { useState, useEffect } from 'react';

interface TableStageProps {
  materials: Material[];
  onStartRace: () => void;
  onBack: () => void;
}

export default function TableStage({ materials, onStartRace, onBack }: TableStageProps) {
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedMaterial(null);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);
  return (
    <div className="flex flex-col items-center justify-center h-full px-4 py-8 relative z-10">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-5xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="px-4 py-2 border border-[#2d3a5a] bg-[#151b2d] text-[#00ff88] hover:border-[#00ff88] hover:shadow-[0_0_15px_rgba(0,255,136,0.3)] transition-all font-mono text-sm"
            style={{ clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))' }}
          >
            ← BACK
          </button>
          <div className="text-center">
            <div className="text-xs text-[#00ff88] font-mono tracking-widest mb-1">ANALYSIS COMPLETE</div>
            <h2 className="text-3xl font-bold text-[#e0e7ff] sci-text tracking-wider">CANDIDATE MATERIALS</h2>
          </div>
          <div className="w-24" /> {/* Spacer for centering */}
        </div>

        {/* Table Container */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="relative"
        >
          {/* Glow Effect */}
          <div className="absolute -inset-0.5 bg-gradient-to-r from-[#00ff88] to-[#00d4ff] opacity-10 blur"></div>
          
          <div className="relative bg-[#151b2d] border-2 border-[#2d3a5a] overflow-hidden"
               style={{ clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px))' }}>
            
            {/* Corner Decorations */}
            <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#00ff88]"></div>
            <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#00ff88]"></div>
            
            <table className="w-full">
              <thead>
                <tr className="bg-[#1e2740] border-b-2 border-[#00ff88]">
                  <th className="px-6 py-4 text-left text-xs font-bold text-[#00ff88] tracking-widest mono-text">
                    MATERIAL ID
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-[#00ff88] tracking-widest mono-text">
                    PERFORMANCE SCORE
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-[#00ff88] tracking-widest mono-text">
                    VISUAL MARKER
                  </th>
                </tr>
              </thead>
              <tbody>
                {materials.map((material, index) => (
                  <motion.tr
                    key={material.name}
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="border-b border-[#2d3a5a] hover:bg-[#1e2740] transition-colors group cursor-pointer"
                    onClick={() => setSelectedMaterial(material)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="text-[#00d4ff] font-mono text-sm">#{(index + 1).toString().padStart(2, '0')}</span>
                        <span className="text-[#e0e7ff] font-semibold">{material.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 max-w-xs bg-[#0a0e1a] border border-[#2d3a5a] h-3 overflow-hidden relative">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${material.score}%` }}
                            transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                            className="h-full bg-gradient-to-r from-[#00ff88] to-[#00d4ff] relative"
                          >
                            <div className="absolute inset-0 bg-[#00ff88] opacity-50 animate-pulse"></div>
                          </motion.div>
                        </div>
                        <span className="text-[#00ff88] font-bold font-mono min-w-[3rem] text-lg">
                          {material.score}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 border-2 border-[#2d3a5a] group-hover:border-[#00ff88] transition-colors relative"
                          style={{ 
                            backgroundColor: material.color,
                            clipPath: 'polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))'
                          }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                        </div>
                        <span className="text-[#8b93b0] text-xs font-mono tracking-wider">
                          {material.color}
                        </span>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Action Button */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8 text-center"
        >
          <motion.button
            onClick={onStartRace}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="relative px-16 py-5 bg-[#00ff88] text-[#0a0e1a] font-bold text-xl shadow-[0_0_40px_rgba(0,255,136,0.6)] hover:shadow-[0_0_60px_rgba(0,255,136,0.8)] transition-all sci-text tracking-widest"
            style={{ clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px))' }}
          >
            <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#0a0e1a]"></div>
            <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#0a0e1a]"></div>
            [ INITIATE RACE SIMULATION ]
          </motion.button>
          
          <div className="mt-4 text-[#8b93b0] text-xs mono-text flex items-center justify-center gap-2">
            <div className="w-1 h-1 bg-[#ff3366] rounded-full animate-pulse"></div>
            <span>QUANTUM PHYSICS ENGINE STANDBY</span>
          </div>
        </motion.div>
      </motion.div>

      {/* Material Details Popup */}
      <AnimatePresence>
        {selectedMaterial && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={() => setSelectedMaterial(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', damping: 20 }}
              className="relative bg-[#151b2d] border-2 border-[#00ff88] p-8 max-w-lg w-full mx-4"
              style={{ clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px))' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Corner Decorations */}
              <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#00ff88]"></div>
              <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#00ff88]"></div>

              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-xs text-[#00d4ff] font-mono tracking-widest mb-1">MATERIAL ANALYSIS</div>
                  <h3 className="text-2xl font-bold text-[#e0e7ff] sci-text tracking-wider">{selectedMaterial.name}</h3>
                </div>
                <button
                  onClick={() => setSelectedMaterial(null)}
                  className="text-[#8b93b0] hover:text-[#00ff88] transition-colors text-2xl leading-none"
                >
                  ×
                </button>
              </div>

              {/* Color Display */}
              <div className="mb-6">
                <div className="text-xs text-[#8b93b0] font-mono mb-2">VISUAL MARKER</div>
                <div className="flex items-center gap-4">
                  <div
                    className="w-16 h-16 border-2 border-[#00ff88] relative"
                    style={{ 
                      backgroundColor: selectedMaterial.color,
                      clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))'
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                  </div>
                  <div>
                    <div className="text-[#e0e7ff] font-mono">{selectedMaterial.color}</div>
                    <div className="text-sm text-[#8b93b0]">Performance: {selectedMaterial.score}</div>
                  </div>
                </div>
              </div>

              {/* Physical Properties */}
              <div className="border-t border-[#2d3a5a] pt-4">
                <div className="text-xs text-[#00d4ff] font-mono tracking-widest mb-4">PHYSICAL PROPERTIES</div>
                <div className="space-y-3 font-mono text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#8b93b0]">Density:</span>
                    <span className="text-[#e0e7ff]">0.9 g/cm³</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8b93b0]">Thermal Conductivity:</span>
                    <span className="text-[#e0e7ff]">2.5 W/(m·K)</span>
                  </div>
                </div>
              </div>

              {/* ESC hint */}
              <div className="mt-6 text-center text-xs text-[#8b93b0] font-mono">
                Press <span className="text-[#00ff88]">ESC</span> to close
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
