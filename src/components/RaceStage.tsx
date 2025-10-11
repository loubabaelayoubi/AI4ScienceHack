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
          className="px-4 py-2 border-2 border-[#2d3a5a] bg-[#151b2d]/95 backdrop-blur-sm text-[#00ff88] hover:border-[#00ff88] hover:shadow-[0_0_15px_rgba(0,255,136,0.3)] transition-all font-mono text-sm"
          style={{ clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))' }}
        >
          ← BACK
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
      <div className="absolute bottom-4 right-4 z-10 max-w-xs">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-[#00ff88] to-[#00d4ff] opacity-20 blur"></div>
        <div className="relative bg-[#151b2d]/95 backdrop-blur-sm border-2 border-[#2d3a5a] px-4 py-3"
             style={{ clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))' }}>
          <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-[#00ff88]"></div>
          <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-[#00ff88]"></div>
          <p className="text-[#00ff88] font-bold text-xs mb-2 tracking-widest mono-text">CONTROLS:</p>
          <p className="text-[#e0e7ff] text-xs mono-text">🖱️ Click marbles to boost</p>
          <p className="text-[#e0e7ff] text-xs mono-text">⌨️ SPACE for chaos event</p>
        </div>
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
              className="relative"
            >
              {/* Glow Effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-[#00ff88] to-[#00d4ff] opacity-30 blur-xl"></div>
              
              <div className="relative bg-[#151b2d] border-4 border-[#00ff88] px-16 py-12 shadow-2xl text-center"
                   style={{ clipPath: 'polygon(0 0, calc(100% - 30px) 0, 100% 30px, 100% 100%, 30px 100%, 0 calc(100% - 30px))' }}>
                
                {/* Corner Accents */}
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#00d4ff]"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#00d4ff]"></div>
                
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="text-[#00ff88] text-xs font-mono tracking-widest mb-4"
                >
                  SIMULATION COMPLETE
                </motion.div>
                
                <motion.h1
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="text-6xl font-bold text-[#e0e7ff] mb-2 sci-text tracking-wider"
                >
                  {winner}
                </motion.h1>
                
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.4 }}
                  className="w-32 h-1 bg-gradient-to-r from-[#00ff88] to-[#00d4ff] mx-auto mb-6"
                />
                
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-xl text-[#8b93b0] mb-8 mono-text tracking-wide"
                >
                  RACE WINNER DETECTED
                </motion.p>
                
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onBack}
                  className="px-10 py-3 bg-[#00ff88] text-[#0a0e1a] font-bold shadow-[0_0_30px_rgba(0,255,136,0.6)] hover:shadow-[0_0_40px_rgba(0,255,136,0.8)] transition-all sci-text tracking-widest"
                  style={{ clipPath: 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))' }}
                >
                  [ RETURN TO START ]
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
