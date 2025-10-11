import { motion } from 'framer-motion';
import { LeaderboardEntry } from '../types';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

export default function Leaderboard({ entries }: LeaderboardProps) {
  const ranks = ['1ST', '2ND', '3RD'];

  return (
    <div className="relative w-80">
      {/* Glow Effect */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-[#00ff88] to-[#00d4ff] opacity-20 blur"></div>
      
      <div className="relative bg-[#151b2d]/95 backdrop-blur-sm border-2 border-[#2d3a5a] p-4"
           style={{ clipPath: 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))' }}>
        
        {/* Corner Accents */}
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#00ff88]"></div>
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#00ff88]"></div>
        
        {/* Header */}
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#2d3a5a]">
          <div className="w-2 h-2 bg-[#ff3366] rounded-full animate-pulse"></div>
          <h3 className="text-[#00ff88] font-bold text-xs tracking-widest mono-text">
            LIVE RANKINGS
          </h3>
        </div>
        
        {/* Entries */}
        <div className="space-y-2">
          {entries.map((entry, index) => (
            <motion.div
              key={entry.name}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="relative bg-[#1e2740]/50 border border-[#2d3a5a] p-3"
              style={{ clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))' }}
            >
              <div className="flex items-center gap-3">
                {/* Rank */}
                <div className="flex flex-col items-center">
                  <span className="text-[#00ff88] font-bold text-lg sci-text">{ranks[index]}</span>
                  <div className="w-6 h-0.5 bg-[#00ff88]"></div>
                </div>
                
                {/* Color Marker */}
                <div
                  className="w-4 h-4 border border-[#2d3a5a]"
                  style={{ 
                    backgroundColor: entry.color,
                    clipPath: 'polygon(0 0, calc(100% - 3px) 0, 100% 3px, 100% 100%, 3px 100%, 0 calc(100% - 3px))'
                  }}
                />
                
                {/* Info */}
                <div className="flex-1">
                  <div className="text-[#e0e7ff] font-semibold text-sm">{entry.name}</div>
                  <div className="text-[#8b93b0] text-xs mono-text">
                    VEL: {entry.speed.toFixed(1)} m/s
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
