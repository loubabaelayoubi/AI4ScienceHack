import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage } from '../types';

interface ChatLogProps {
  messages: ChatMessage[];
}

export default function ChatLog({ messages }: ChatLogProps) {
  return (
    <div className="relative w-80">
      {/* Glow Effect */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-[#00ff88] to-[#00d4ff] opacity-20 blur"></div>
      
      <div className="relative bg-[#151b2d]/95 backdrop-blur-sm border-2 border-[#2d3a5a] p-4 max-h-64 overflow-y-auto"
           style={{ clipPath: 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))' }}>
        
        {/* Corner Accents */}
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#00ff88]"></div>
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#00ff88]"></div>
        
        {/* Header */}
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#2d3a5a]">
          <div className="w-2 h-2 bg-[#00ff88] rounded-full animate-pulse"></div>
          <h3 className="text-[#00ff88] font-bold text-xs tracking-widest mono-text">
            EVENT LOG
          </h3>
        </div>
        
        {/* Messages */}
        <div className="space-y-2">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="text-xs text-[#e0e7ff] bg-[#1e2740]/50 px-3 py-2 border-l-2 border-[#00d4ff] mono-text"
              >
                <span className="text-[#8b93b0]">&gt;</span> {message.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
