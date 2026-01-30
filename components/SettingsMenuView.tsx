
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, 
  User, 
  LogOut,
  Edit2,
  Check,
  Cloud,
  Database,
  Maximize2,
  Minimize2,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SettingsMenuViewProps {
  userName: string;
  userEmail: string;
  onUpdateName: (name: string) => void;
  onBack: () => void;
  onLogout: () => void;
}

const SettingsMenuView: React.FC<SettingsMenuViewProps> = ({ userName, userEmail, onUpdateName, onBack, onLogout }) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(userName);
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);
  const [fullscreenSupported, setFullscreenSupported] = useState(true);

  const isMock = supabase.isMock;

  useEffect(() => {
    // Check if fullscreen is supported in this environment
    const isSupported = document.fullscreenEnabled || 
                          (document as any).webkitFullscreenEnabled || 
                          (document as any).mozFullScreenEnabled || 
                          (document as any).msFullscreenEnabled;
    setFullscreenSupported(!!isSupported);

    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleSaveName = async () => {
    if (tempName.trim()) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('profiles').update({ name: tempName.trim() }).eq('id', user.id);
      }
      onUpdateName(tempName.trim());
      setIsEditingName(false);
    }
  };

  const toggleFullscreen = () => {
    if (!fullscreenSupported) {
      alert("Fullscreen is restricted by your browser or current viewing environment (e.g. inside a preview frame). To use fullscreen, open the app in a standalone tab.");
      return;
    }

    if (!document.fullscreenElement) {
      const element = document.documentElement;
      const requestMethod = element.requestFullscreen || 
                          (element as any).webkitRequestFullscreen || 
                          (element as any).mozRequestFullScreen || 
                          (element as any).msRequestFullscreen;

      if (requestMethod) {
        requestMethod.call(element).catch(err => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
          alert("Fullscreen request denied. This often happens if the app is embedded in another site.");
        });
      }
    } else {
      const exitMethod = document.exitFullscreen || 
                        (document as any).webkitExitFullscreen || 
                        (document as any).mozCancelFullScreen || 
                        (document as any).msExitFullscreen;
      if (exitMethod) {
        exitMethod.call(document);
      }
    }
  };

  const factoryReset = () => {
    if (confirm("DANGER: This will delete all local tasks and profile data. Continue?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 overflow-y-auto px-6 pt-12 pb-32"
    >
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400 hover:text-white transition-colors">
          <ChevronLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Settings</h1>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-0.5">Configuration</p>
        </div>
      </div>

      <div className="bg-[#121212] border border-white/5 rounded-3xl p-6 mb-8 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500 border border-orange-500/20 shrink-0">
              <User size={28} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest truncate">{userEmail || 'Local Profile'}</p>
              {isEditingName ? (
                <div className="flex items-center gap-2 mt-1">
                  <input 
                    autoFocus
                    className="bg-white/5 border border-white/20 rounded-xl px-3 py-1.5 text-sm text-white outline-none w-full"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                  />
                  <button onClick={handleSaveName} className="text-green-500 shrink-0"><Check size={20} /></button>
                </div>
              ) : (
                <h3 className="text-lg font-bold text-white flex items-center gap-2 truncate">
                  {userName} 
                  <button onClick={() => setIsEditingName(true)} className="text-gray-600 hover:text-orange-500 shrink-0"><Edit2 size={16} /></button>
                </h3>
              )}
            </div>
          </div>
        </div>
        <div className="h-px bg-white/5 w-full my-6" />
        <div className="flex justify-between items-center text-[10px] text-gray-500 font-bold uppercase tracking-widest">
            <span>Data Engine</span>
            <span className={`${isMock ? 'text-blue-500' : 'text-green-500'} flex items-center`}>
              {isMock ? <Database size={10} className="mr-1"/> : <Cloud size={10} className="mr-1"/>}
              {isMock ? 'Local Secure' : 'Live Cloud Sync'}
            </span>
        </div>
      </div>

      <div className="space-y-6 mb-10">
        <div>
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 px-2 mb-4">Display & Controls</h2>
          <div className="space-y-2">
            <button 
              onClick={toggleFullscreen}
              className={`w-full bg-[#121212] border border-white/5 rounded-2xl p-5 flex flex-col gap-4 group transition-all ${!fullscreenSupported ? 'opacity-50' : 'active:scale-[0.98]'}`}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400">
                    {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                  </div>
                  <span className="font-bold text-sm uppercase tracking-widest text-gray-200">Fullscreen Mode</span>
                </div>
                <div className={`w-10 h-6 rounded-full relative transition-colors ${isFullscreen ? 'bg-orange-500' : 'bg-gray-800'}`}>
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${isFullscreen ? 'translate-x-5' : 'translate-x-1'}`} />
                </div>
              </div>
              {!fullscreenSupported && (
                <div className="flex items-start gap-2 bg-red-500/10 p-3 rounded-xl border border-red-500/20">
                  <AlertCircle size={14} className="text-red-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-red-500 text-left leading-relaxed font-bold uppercase tracking-wider">
                    Fullscreen is disabled in this frame. Open in a new tab to enable.
                  </p>
                </div>
              )}
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 px-2 mb-4">Advanced</h2>
          <div className="space-y-2">
            <button 
              onClick={factoryReset}
              className="w-full bg-[#121212] border border-white/5 rounded-2xl p-5 flex items-center gap-4 text-red-500/70 hover:text-red-500 hover:bg-red-500/5 transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <RotateCcw size={20} />
              </div>
              <span className="font-bold text-sm uppercase tracking-widest">Factory Reset</span>
            </button>

            <button 
              onClick={onLogout}
              className="w-full bg-[#121212] border border-white/5 rounded-2xl p-5 flex items-center gap-4 text-gray-300 hover:bg-[#1a1a1a] transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                <LogOut size={20} />
              </div>
              <span className="font-bold text-sm uppercase tracking-widest">Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-16 text-center">
        <div className="inline-block p-1 px-3 bg-white/5 rounded-full mb-3">
            <span className="text-[9px] text-gray-500 font-black uppercase tracking-widest">Volt v2.1.2 Mobile-First</span>
        </div>
        <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest leading-loose">
          {isMock ? 'Mock Backend Active' : 'Supabase Secured Architecture'}<br/>
          Project ID: sniqcxdmxjmoblieoksr
        </p>
      </div>
    </motion.div>
  );
};

export default SettingsMenuView;
