
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, Mail, Lock, User, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface OnboardingViewProps {
  onComplete: (user: any) => void;
}

const OnboardingView: React.FC<OnboardingViewProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const handleAuth = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Attempt Sign Up
      const { data, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.name,
          }
        }
      });

      if (authError) throw authError;
      
      if (data?.user) {
        // We call onComplete immediately. 
        // App.tsx has a self-healing fetchUserData that creates the profile record if it's missing.
        onComplete(data.user);
      } else {
        throw new Error("Account created but session could not be established.");
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      setError(err.message || 'Authentication failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = formData.name.trim() && 
                      formData.email.includes('@') && 
                      formData.password.length >= 6;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col items-center justify-center px-8 text-center bg-[#0a0a0a] relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-orange-600/10 to-transparent pointer-events-none" />
      
      {step === 1 ? (
        <motion.div initial={{ y: 20 }} animate={{ y: 0 }} className="space-y-8 z-10">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#FF5500] to-[#FF8800] flex items-center justify-center mx-auto shadow-2xl shadow-orange-900/40 glow-orange">
            <Zap size={48} className="text-white fill-white" />
          </div>
          <div className="space-y-4">
            <h1 className="text-5xl font-black tracking-tighter text-white">VOLT</h1>
            <p className="text-gray-400 text-lg leading-relaxed max-w-[280px] mx-auto">
              Master your attention. <br/>Reclaim your time.
            </p>
          </div>
          <button 
            onClick={() => setStep(2)}
            className="w-full py-5 bg-white text-black font-black uppercase tracking-[0.2em] rounded-full flex items-center justify-center gap-2 group active:scale-95 transition-all"
          >
            Get Started <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      ) : (
        <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="w-full space-y-8 z-10 py-12">
          <div className="text-left space-y-2">
            <h2 className="text-4xl font-bold text-white tracking-tight">Cloud Sync</h2>
            <p className="text-gray-400 text-sm">Create an account to backup your progress.</p>
          </div>
          
          <div className="space-y-4">
            <div className="relative group">
              <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors"><User size={18} /></div>
              <input 
                type="text" placeholder="Full Name" 
                className="w-full bg-[#121212] border border-white/5 rounded-2xl pl-14 pr-6 py-5 text-sm text-white outline-none focus:border-orange-500/50 transition-all"
                value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="relative group">
              <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors"><Mail size={18} /></div>
              <input 
                type="email" placeholder="Email Address" 
                className="w-full bg-[#121212] border border-white/5 rounded-2xl pl-14 pr-6 py-5 text-sm text-white outline-none focus:border-orange-500/50 transition-all"
                value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>

            <div className="relative group">
              <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors"><Lock size={18} /></div>
              <input 
                type="password" placeholder="Password (min. 6 chars)" 
                className="w-full bg-[#121212] border border-white/5 rounded-2xl pl-14 pr-6 py-5 text-sm text-white outline-none focus:border-orange-500/50 transition-all"
                value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>

            {error && <p className="text-red-500 text-xs font-bold text-left px-2 bg-red-500/10 py-2 rounded-lg">{error}</p>}
          </div>

          <button 
            disabled={!isFormValid || loading}
            onClick={handleAuth}
            className={`w-full py-5 font-black uppercase tracking-[0.2em] rounded-full transition-all active:scale-95 flex items-center justify-center ${
              isFormValid && !loading
              ? 'bg-gradient-to-r from-[#FF5500] to-[#FF8800] text-white shadow-xl shadow-orange-900/40' 
              : 'bg-gray-800 text-gray-500 opacity-50 cursor-not-allowed'
            }`}
          >
            {loading ? <Loader2 className="animate-spin mr-2" /> : null}
            {loading ? 'Securing...' : 'Create Account'}
          </button>
          
          <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">
            By continuing, you agree to the Volt Focus Pact.
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default OnboardingView;
