import { motion } from 'framer-motion';
import { Material } from '../types';

interface TableStageProps {
  materials: Material[];
  onStartRace: () => void;
  onBack: () => void;
}

export default function TableStage({ materials, onStartRace, onBack }: TableStageProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-4 py-8">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-4xl"
      >
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className="px-4 py-2 text-purple-300 hover:text-white transition-colors"
          >
            ← Back
          </button>
          <h2 className="text-3xl font-bold text-white">Candidate Materials</h2>
          <div className="w-20" /> {/* Spacer for centering */}
        </div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white/10 backdrop-blur-md rounded-2xl border border-purple-400/30 overflow-hidden shadow-2xl"
        >
          <table className="w-full">
            <thead>
              <tr className="bg-purple-500/20 border-b border-purple-400/30">
                <th className="px-6 py-4 text-left text-sm font-semibold text-purple-200 uppercase tracking-wider">
                  Material
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-purple-200 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-purple-200 uppercase tracking-wider">
                  Color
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
                  className="border-b border-purple-400/20 hover:bg-white/5 transition-colors"
                >
                  <td className="px-6 py-4 text-white font-medium">
                    {material.name}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 max-w-xs bg-slate-700/50 rounded-full h-2 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${material.score}%` }}
                          transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                        />
                      </div>
                      <span className="text-purple-200 font-semibold min-w-[3rem]">
                        {material.score}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg border-2 border-white/30 shadow-lg"
                        style={{ backgroundColor: material.color }}
                      />
                      <span className="text-purple-300 text-sm font-mono">
                        {material.color}
                      </span>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8 text-center"
        >
          <motion.button
            onClick={onStartRace}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-12 py-4 text-xl font-bold rounded-2xl bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white shadow-lg shadow-purple-500/50 hover:shadow-xl hover:shadow-purple-500/60 transition-all"
          >
            🏁 Start Chaos Race
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}
