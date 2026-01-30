
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { X, ShieldAlert, Target, Clock, Zap, ShieldCheck, Shield } from 'lucide-react';
import { FocusSession } from '../types';

interface ActiveSessionViewProps {
  session: FocusSession;
  isGracePeriod: boolean;
  onCancel: () => void;
  onSimulateDistraction: () => void;
}

const ActiveSessionView: React.FC<ActiveSessionViewProps> = ({ session, isGracePeriod, onCancel, onSimulateDistraction }) => {
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = useMemo(() => {
    return (session.remainingSeconds / (session.duration * 60)) * 100;
  }, [session.remainingSeconds, session.duration]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col items-center pt-24 pb-12 relative"
    >
      {/* Background Glow */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-[100px] -z-10 transition-colors duration-1000 ${
        isGracePeriod ? 'bg-blue-600/10' : 'bg-orange-600/10 pulse-orange'
      }`} />

      {/* Top Status Tag */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className={`border px-6 py-2 rounded-full mb-12 flex items-center gap-2 transition-colors ${
          isGracePeriod 
          ? 'bg-blue-500/10 border-blue-500/20 text-blue-500' 
          : 'bg-orange-500/10 border-orange-500/20 text-orange-500'
        }`}
      >
        {isGracePeriod ? (
          <>
            <Shield size={12} className="animate-pulse" />
            <span className="font-bold uppercase tracking-widest text-[10px]">Blocking Initializing...</span>
          </>
        ) : (
          <>
            <Target size={12} />
            <span className="font-bold uppercase tracking-widest text-[10px]">High Voltage Focus</span>
          </>
        )}
      </motion.div>

      <h2 className="text-xl font-bold text-center px-8 mb-16 text-gray-200">
        "{session.promise}"
      </h2>

      {/* Large Countdown */}
      <div className="relative mb-24">
        <svg className="w-64 h-64 -rotate-90">
          <circle 
            cx="128" cy="128" r="120" 
            stroke="currentColor" strokeWidth="4" fill="transparent" 
            className="text-white/5"
          />
          <motion.circle 
            cx="128" cy="128" r="120" 
            stroke="currentColor" strokeWidth="8" fill="transparent" 
            strokeDasharray={754}
            animate={{ strokeDashoffset: 754 - (754 * progress) / 100 }}
            className={isGracePeriod ? 'text-blue-500' : 'text-orange-500'}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-7xl font-black tracking-tighter tabular-nums">
            {formatTime(session.remainingSeconds)}
          </span>
          <span className="text-gray-500 font-bold uppercase tracking-widest text-xs mt-2">
            Remaining
          </span>
        </div>
      </div>

      <div className="flex-1" />

      {/* Action Buttons */}
      <div className="w-full px-8 space-y-4">
        <div className="flex justify-between items-center mb-4 px-2">
            <div className="flex flex-col">
                <span className="text-gray-500 text-[10px] uppercase font-bold tracking-widest">Mode</span>
                <span className="text-white font-bold">{session.mode}</span>
            </div>
            <div className="flex flex-col text-right">
                <span className="text-gray-500 text-[10px] uppercase font-bold tracking-widest">Interruptions</span>
                <span className="text-orange-500 font-bold">{session.distractionCount}</span>
            </div>
        </div>

        <button 
          onClick={onSimulateDistraction}
          disabled={isGracePeriod}
          className={`w-full py-4 border rounded-2xl flex items-center justify-center transition-all ${
            isGracePeriod 
            ? 'bg-gray-900 border-white/5 text-gray-700 opacity-50' 
            : 'bg-[#121212] border-white/10 text-gray-400 hover:text-white'
          }`}
        >
          <ShieldAlert size={18} className="mr-2" />
          <span className="text-sm font-semibold">
            {isGracePeriod ? 'Arming Shield...' : 'Simulate Interruption'}
          </span>
        </button>

        <button 
          onClick={onCancel}
          className="w-full py-4 text-gray-600 font-bold uppercase tracking-widest text-xs hover:text-red-500 transition-colors"
        >
          Abandon Session
        </button>
      </div>

      <div className="mt-8 flex items-center gap-2">
        <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${isGracePeriod ? 'bg-blue-500' : 'bg-orange-500'}`} />
        <span className="text-[10px] text-gray-500 uppercase tracking-widest font-black">
          {isGracePeriod ? 'Shield Warming Up' : 'Volt Shield Locked'}
        </span>
      </div>
    </motion.div>
  );
};

export default ActiveSessionView;
