import { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/cannon';
import { Material, ChatMessage, LeaderboardEntry } from '../types';
import RaceScene from './RaceScene';
import ChatLog from './ChatLog';
import Leaderboard from './Leaderboard';
import { motion, AnimatePresence } from 'framer-motion';

interface RaceStageProps {
  materials: Material[];
  onBack: () => void;
}

export default function RaceStage({ materials, onBack }: RaceStageProps) {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [winner, setWinner] = useState<string | null>(null);
  const [slowMotion, setSlowMotion] = useState(false);
  const messageIdRef = useRef(0);

  const addChatMessage = (text: string) => {
    const message: ChatMessage = {
      id: messageIdRef.current++,
      text,
      timestamp: Date.now(),
    };
    setChatMessages((prev) => [...prev, message].slice(-10)); // Keep last 10 messages
  };

  const handleChaosEvent = (eventName: string) => {
    addChatMessage(`🌪️ ${eventName} triggered!`);
  };

  const handleMarbleClick = (marbleName: string) => {
    addChatMessage(`⚡ User boosted ${marbleName}!`);
  };

  const handleWinner = (marbleName: string) => {
    setWinner(marbleName);
    setSlowMotion(true);
    addChatMessage(`🏆 ${marbleName} wins the race!`);
  };

  useEffect(() => {
    addChatMessage('🏁 Race started! Click marbles to boost them!');
    addChatMessage('⌨️ Press SPACE for random chaos events!');
  }, []);

  return (
    <div className="relative w-full h-full">
      {/* 3D Canvas */}
      <Canvas
        shadows
        camera={{ position: [0, 15, 30], fov: 60 }}
        className="bg-gradient-to-b from-slate-900 to-slate-800"
      >
        <Physics
          gravity={[0, -30, 0]}
          defaultContactMaterial={{
            friction: 0.1,
            restitution: 0.6,
          }}
        >
          <RaceScene
            materials={materials}
            onChaosEvent={handleChaosEvent}
            onMarbleClick={handleMarbleClick}
            onWinner={handleWinner}
            onLeaderboardUpdate={setLeaderboard}
            slowMotion={slowMotion}
          />
        </Physics>
      </Canvas>

      {/* UI Overlays */}
      <div className="absolute top-4 left-4 z-10">
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-800/80 backdrop-blur-sm text-white rounded-lg hover:bg-slate-700/80 transition-colors border border-white/20"
        >
          ← Back
        </button>
      </div>

      {/* Leaderboard */}
      <div className="absolute top-4 right-4 z-10">
        <Leaderboard entries={leaderboard} />
      </div>

      {/* Chat Log */}
      <div className="absolute bottom-4 left-4 z-10">
        <ChatLog messages={chatMessages} />
      </div>

      {/* Instructions */}
      <div className="absolute bottom-4 right-4 z-10 bg-slate-800/80 backdrop-blur-sm px-4 py-3 rounded-lg border border-purple-400/30 text-purple-200 text-sm max-w-xs">
        <p className="font-semibold mb-1">Controls:</p>
        <p>🖱️ Click marbles to boost</p>
        <p>⌨️ SPACE for chaos event</p>
      </div>

      {/* Winner Overlay */}
      <AnimatePresence>
        {winner && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              className="bg-gradient-to-br from-purple-600 to-pink-600 px-16 py-12 rounded-3xl shadow-2xl text-center border-4 border-white/30"
            >
              <motion.h1
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="text-6xl font-bold text-white mb-4"
              >
                🏆 {winner} Wins!
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-2xl text-purple-100 mb-8"
              >
                Victory in the Chaos Race!
              </motion.p>
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onBack}
                className="px-8 py-3 bg-white text-purple-600 font-bold rounded-xl hover:bg-purple-50 transition-colors"
              >
                Back to Start
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
