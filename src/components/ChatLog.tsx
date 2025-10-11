import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage } from '../types';

interface ChatLogProps {
  messages: ChatMessage[];
}

export default function ChatLog({ messages }: ChatLogProps) {
  return (
    <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg border border-purple-400/30 p-4 w-80 max-h-64 overflow-y-auto">
      <h3 className="text-purple-200 font-semibold mb-2 text-sm uppercase tracking-wide">
        Event Log
      </h3>
      <div className="space-y-2">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="text-sm text-purple-100 bg-slate-700/50 px-3 py-2 rounded"
            >
              {message.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
