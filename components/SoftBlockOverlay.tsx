
import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, ArrowLeft, Instagram, Lock } from 'lucide-react';

interface SoftBlockOverlayProps {
  promise: string;
  unlocksRemaining: number;
  onBackToFocus: () => void;
  onUseUnlock: () => void;
}

const SoftBlockOverlay: React.FC<SoftBlockOverlayProps> = ({ promise, unlocksRemaining, onBackToFocus, onUseUnlock }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center px-8 text-center"
    >
      <div className="w-24 h-24 rounded-full bg-orange-500/20 flex items-center justify-center mb-12 glow-orange border border-orange-500/30">
        <ShieldAlert size={48} className="text-orange-500" />
      </div>

      <h2 className="text-sm uppercase tracking-[0.3em] font-black text-orange-500 mb-4">Soft Block Active</h2>
      <h3 className="text-3xl font-bold mb-8 leading-tight">Wait, you promised<br/>yourself.</h3>
      
      <div className="bg-[#121212] p-6 rounded-3xl border border-white/5 mb-12 w-full max-w-sm">
        <p className="text-gray-400 text-sm italic mb-2">Your intention:</p>
        <p className="text-xl font-medium text-white">"{promise}"</p>
      </div>

      <div className="flex flex-col items-center gap-6 w-full max-w-sm">
        <button 
          onClick={onBackToFocus}
          className="w-full py-5 bg-orange-500 text-white font-black uppercase tracking-widest rounded-full shadow-2xl shadow-orange-900/40 hover:scale-[1.02] transition-transform"
        >
          Go Back to Focus
        </button>

        <div className="w-full flex flex-col items-center">
            <button 
              disabled={unlocksRemaining <= 0}
              onClick={onUseUnlock}
              className={`text-sm font-bold flex items-center transition-colors ${
                unlocksRemaining > 0 ? 'text-gray-500 hover:text-white' : 'text-gray-700 cursor-not-allowed'
              }`}
            >
              <Lock size={14} className="mr-2" />
              Use Anyway ({unlocksRemaining} Unlocks Left)
            </button>
            {unlocksRemaining === 0 && (
                <p className="text-[10px] text-red-500/50 uppercase mt-2 tracking-widest">Daily limit reached</p>
            )}
        </div>
      </div>

      <div className="absolute bottom-12 flex items-center gap-4 px-6 py-3 bg-white/5 rounded-2xl border border-white/5">
        <Instagram size={16} className="text-gray-500" />
        <span className="text-xs text-gray-500 font-medium tracking-tight">Time on IG today: <span className="text-white font-bold">45m</span></span>
      </div>
    </motion.div>
  );
};

export default SoftBlockOverlay;
