
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Zap, Target, Clock, ShieldCheck } from 'lucide-react';
import { FocusMode } from '../types';
import { FOCUS_MODES } from '../constants';

interface FocusSetupViewProps {
  onBack: () => void;
  onStart: (mode: FocusMode, promise: string) => void;
}

const FocusSetupView: React.FC<FocusSetupViewProps> = ({ onBack, onStart }) => {
  const [selectedMode, setSelectedMode] = useState<FocusMode>('Deep Work');
  const [promise, setPromise] = useState('');
  const [step, setStep] = useState(1);

  const handleStart = () => {
    if (promise.trim()) {
      onStart(selectedMode, promise.trim());
    }
  };

  const currentModeData = FOCUS_MODES.find(m => m.label === selectedMode)!;

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="flex-1 px-6 pt-12 pb-12 flex flex-col"
    >
      <button onClick={onBack} className="text-gray-400 flex items-center mb-10 hover:text-white">
        <ChevronLeft size={24} />
        <span className="font-medium">Cancel</span>
      </button>

      {step === 1 ? (
        <div className="flex-1 flex flex-col">
          <h2 className="text-4xl font-bold mb-2">Choose your mode.</h2>
          <p className="text-gray-400 mb-12">Select the intensity for your next session.</p>

          <div className="space-y-4 flex-1">
            {FOCUS_MODES.map((mode) => (
              <button
                key={mode.label}
                onClick={() => setSelectedMode(mode.label)}
                className={`w-full p-6 rounded-3xl text-left flex items-center justify-between border transition-all ${
                  selectedMode === mode.label 
                    ? 'bg-[#FF5500]/10 border-[#FF5500] glow-orange' 
                    : 'bg-[#121212] border-white/5 hover:border-white/10'
                }`}
              >
                <div>
                  <h3 className={`font-bold text-lg ${selectedMode === mode.label ? 'text-white' : 'text-gray-400'}`}>
                    {mode.label}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">{mode.description}</p>
                </div>
                <div className={`font-bold text-xl ${selectedMode === mode.label ? 'text-[#FF5500]' : 'text-gray-500'}`}>
                  {mode.duration}m
                </div>
              </button>
            ))}
          </div>

          <button 
            onClick={() => setStep(2)}
            className="w-full py-5 bg-white text-black font-black uppercase tracking-[0.2em] rounded-full hover:scale-[0.98] transition-transform"
          >
            Continue
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          <h2 className="text-4xl font-bold mb-2">The Promise.</h2>
          <p className="text-gray-400 mb-8">What exactly are you going to finish?</p>

          <div className="bg-[#121212] p-8 rounded-3xl border border-white/10 flex-1 mb-8">
            <textarea
              autoFocus
              className="w-full h-full bg-transparent border-none focus:ring-0 text-xl font-medium text-white placeholder-gray-600 resize-none"
              placeholder="e.g. Finish the React deployment script..."
              value={promise}
              onChange={(e) => setPromise(e.target.value)}
            />
          </div>

          <div className="space-y-6 mb-8">
            <div className="flex items-center text-sm text-gray-400">
              <ShieldCheck size={18} className="text-[#FF5500] mr-3" />
              <span>Soft blocking will trigger if you stray.</span>
            </div>
            <div className="flex items-center text-sm text-gray-400">
              <Clock size={18} className="text-[#FF5500] mr-3" />
              <span>Full {currentModeData.duration}m deep focus period.</span>
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              onClick={() => setStep(1)}
              className="px-8 py-5 bg-[#121212] text-white font-bold rounded-full border border-white/10"
            >
              Back
            </button>
            <button 
              disabled={!promise.trim()}
              onClick={handleStart}
              className={`flex-1 py-5 font-black uppercase tracking-[0.2em] rounded-full transition-all ${
                promise.trim() 
                  ? 'bg-gradient-to-r from-[#FF5500] to-[#FF8800] text-white shadow-xl shadow-orange-900/40' 
                  : 'bg-gray-800 text-gray-500 opacity-50 cursor-not-allowed'
              }`}
            >
              Lock In & Start
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default FocusSetupView;
