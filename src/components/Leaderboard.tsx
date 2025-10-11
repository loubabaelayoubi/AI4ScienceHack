import { motion } from 'framer-motion';
import { LeaderboardEntry } from '../types';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

export default function Leaderboard({ entries }: LeaderboardProps) {
  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg border border-purple-400/30 p-4 w-72">
      <h3 className="text-purple-200 font-semibold mb-3 text-sm uppercase tracking-wide">
        Live Leaderboard
      </h3>
      <div className="space-y-2">
        {entries.map((entry, index) => (
          <motion.div
            key={entry.name}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center gap-3 bg-slate-700/50 px-3 py-2 rounded"
          >
            <span className="text-2xl">{medals[index]}</span>
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <div className="flex-1">
              <div className="text-white font-medium text-sm">{entry.name}</div>
              <div className="text-purple-300 text-xs">
                Speed: {entry.speed.toFixed(1)} m/s
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
