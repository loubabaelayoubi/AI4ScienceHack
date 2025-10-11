import { useState } from 'react';
import { motion } from 'framer-motion';

interface InputStageProps {
  onSearch: (query: string) => void;
}

export default function InputStage({ onSearch }: InputStageProps) {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    
    // Simulate loading delay
    setTimeout(() => {
      setIsLoading(false);
      onSearch(query);
    }, 2500);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full px-4 relative z-10">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-3xl"
      >
        {/* Header with Technical Styling */}
        <div className="mb-8 text-center">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-block mb-4 px-4 py-1 border border-[#00ff88] bg-[#00ff88]/10 text-[#00ff88] text-xs font-mono tracking-widest"
          >
            MATERIAL ANALYSIS SYSTEM v2.1
          </motion.div>
          
          <h1 className="text-6xl font-bold text-[#e0e7ff] mb-3 sci-text tracking-wider">
            MATERIAL RACE
          </h1>
          
          <div className="flex items-center justify-center gap-2 text-[#8b93b0] text-sm mono-text">
            <span className="w-2 h-2 bg-[#00ff88] rounded-full animate-pulse"></span>
            <span>QUANTUM PHYSICS SIMULATION ENGINE</span>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#00ff88] to-[#00d4ff] opacity-20 blur"></div>
            <div className="relative">
              <label className="block text-[#00ff88] text-xs font-mono mb-2 tracking-wider">
                QUERY INPUT
              </label>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., I want a material to build a roof in Marrakech"
                disabled={isLoading}
                className="w-full px-6 py-4 text-lg bg-[#151b2d] border-2 border-[#2d3a5a] text-[#e0e7ff] placeholder-[#8b93b0] focus:outline-none focus:border-[#00ff88] focus:shadow-[0_0_20px_rgba(0,255,136,0.3)] transition-all disabled:opacity-50 font-mono"
                style={{ clipPath: 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))' }}
              />
              
              {/* Corner Accents */}
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#00ff88]"></div>
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#00ff88]"></div>
            </div>
          </div>

          <motion.button
            type="submit"
            disabled={isLoading || !query.trim()}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative w-full py-4 text-lg font-bold bg-[#00ff88] text-[#0a0e1a] shadow-[0_0_30px_rgba(0,255,136,0.5)] hover:shadow-[0_0_40px_rgba(0,255,136,0.7)] transition-all disabled:opacity-50 disabled:cursor-not-allowed sci-text tracking-widest"
            style={{ clipPath: 'polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))' }}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-3">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                ANALYZING MATERIALS...
              </span>
            ) : (
              '[ INITIATE ANALYSIS ]'
            )}
          </motion.button>
        </form>

        {/* Footer Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8 flex items-center justify-center gap-4 text-[#8b93b0] text-xs mono-text"
        >
          <div className="flex items-center gap-2">
            <div className="w-1 h-1 bg-[#00ff88] rounded-full"></div>
            <span>NEURAL NETWORK ACTIVE</span>
          </div>
          <div className="w-px h-4 bg-[#2d3a5a]"></div>
          <div className="flex items-center gap-2">
            <div className="w-1 h-1 bg-[#00d4ff] rounded-full"></div>
            <span>PHYSICS ENGINE READY</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
