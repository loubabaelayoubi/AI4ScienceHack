import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/cannon';
import { Material, LeaderboardEntry } from '../types';
import RaceScene from './RaceScene';
import Leaderboard from './Leaderboard';
import { motion, AnimatePresence } from 'framer-motion';

interface RaceStageProps {
  materials: Material[];
  onBack: () => void;
}

export default function RaceStage({ materials, onBack }: RaceStageProps) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [winner, setWinner] = useState<string | null>(null);

  const handleWinner = (marbleName: string) => {
    setWinner(marbleName);
  };

  return (
    <div className="relative w-full h-full">
      {/* 3D Canvas */}
      <Canvas
        shadows
        camera={{ position: [0, 8, 15], fov: 70 }}
        className="bg-gradient-to-b from-[#0a0e1a] to-[#151b2d]"
      >
        <Physics
          gravity={[0, -25, 0]}
          defaultContactMaterial={{
            friction: 0.1,
            restitution: 0.3,
          }}
        >
          <RaceScene
            materials={materials}
            onWinner={handleWinner}
            onLeaderboardUpdate={setLeaderboard}
          />
        </Physics>
      </Canvas>

      {/* UI Overlays */}
      <div className="absolute top-4 left-4 z-10">
        <button
          onClick={onBack}
          className="px-6 py-3 border-2 border-[#00ff88] bg-[#151b2d]/80 backdrop-blur-sm text-[#00ff88] hover:bg-[#00ff88] hover:text-[#0a0e1a] transition-all font-mono text-sm font-bold tracking-wider"
          style={{ clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))' }}
        >
          ← BACK
        </button>
      </div>

      {/* Leaderboard */}
      <div className="absolute top-4 right-4 z-10">
        <Leaderboard entries={leaderboard} />
      </div>

      {/* Winner Overlay */}
      <AnimatePresence>
        {winner && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              className="relative bg-gradient-to-br from-[#00ff88] to-[#00d4ff] px-20 py-16 border-4 border-white/30 text-center"
              style={{ clipPath: 'polygon(0 0, calc(100% - 30px) 0, 100% 30px, 100% 100%, 30px 100%, 0 calc(100% - 30px))' }}
            >
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white/50"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white/50"></div>
              
              <motion.h1
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="text-7xl font-bold text-[#0a0e1a] mb-6 sci-text tracking-wider"
              >
                🏆 WINNER
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-4xl font-bold text-[#0a0e1a] mb-8"
              >
                {winner}
              </motion.p>
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onBack}
                className="px-10 py-4 bg-[#0a0e1a] text-[#00ff88] font-bold text-xl border-2 border-[#0a0e1a] hover:bg-[#151b2d] transition-all font-mono tracking-widest"
                style={{ clipPath: 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))' }}
              >
                BACK TO START
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
