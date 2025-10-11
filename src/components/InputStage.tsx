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
    <div className="flex flex-col items-center justify-center h-full px-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-2xl"
      >
        <h1 className="text-5xl font-bold text-white mb-4 text-center">
          Material Chaos Race
        </h1>
        <p className="text-xl text-purple-200 mb-12 text-center">
          Describe your use case and watch materials compete in a chaotic 3D race
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., I want a material to build a roof in Marrakech"
              disabled={isLoading}
              className="w-full px-6 py-4 text-lg rounded-2xl bg-white/10 backdrop-blur-md border-2 border-purple-400/50 text-white placeholder-purple-300/50 focus:outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-400/20 transition-all disabled:opacity-50"
            />
          </div>

          <motion.button
            type="submit"
            disabled={isLoading || !query.trim()}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-4 text-lg font-semibold rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50 hover:shadow-xl hover:shadow-purple-500/60 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
                Analyzing materials...
              </span>
            ) : (
              'Search'
            )}
          </motion.button>
        </form>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 text-center text-purple-300/70 text-sm"
        >
          <p>✨ Powered by chaos physics and material science</p>
        </motion.div>
      </motion.div>
    </div>
  );
}
