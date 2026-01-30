
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  ChevronLeft, 
  Instagram, 
  Music2, 
  Youtube, 
  Twitter, 
  Facebook,
  Smartphone,
  Clock,
  Calendar,
  Plus,
  X,
  Search,
  Trash2,
  Filter,
  ShieldAlert,
  Zap
} from 'lucide-react';
import { BlockedApp } from '../types';

interface AppBlockerViewProps {
  apps: BlockedApp[];
  onUpdateApp: (app: BlockedApp) => void;
  onDeleteApp: (id: string) => void;
  onAddApp: (name: string) => void;
  onBack: () => void;
}

const IconMap: Record<string, any> = {
  Instagram,
  Music2,
  Youtube,
  Twitter,
  Facebook,
  Smartphone
};

const AppBlockerView: React.FC<AppBlockerViewProps> = ({ apps, onUpdateApp, onDeleteApp, onAddApp, onBack }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAppName, setNewAppName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'blocked' | 'scheduled'>('all');

  const filteredApps = useMemo(() => {
    return apps.filter(app => {
      const matchesSearch = app.name.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
      
      if (activeFilter === 'blocked') return app.isBlocked;
      if (activeFilter === 'scheduled') return app.isScheduled;
      return true;
    });
  }, [apps, searchQuery, activeFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newAppName.trim()) {
      onAddApp(newAppName.trim());
      setNewAppName('');
      setShowAddForm(false);
    }
  };

  const activeBlocksCount = apps.filter(a => a.isBlocked).length;

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="flex-1 overflow-y-auto px-6 pt-12 pb-32"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-400 hover:text-white transition-colors">
            <ChevronLeft size={24} />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">App Blocker</h1>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-0.5">Focus Armor</p>
          </div>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="w-10 h-10 rounded-full bg-[#FF5500] flex items-center justify-center text-white shadow-lg shadow-orange-900/20 active:scale-90 transition-transform"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* System Status Banner */}
      <div className="bg-[#121212] border border-white/5 rounded-3xl p-5 mb-8 flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${activeBlocksCount > 0 ? 'bg-green-500/10 text-green-500 shadow-[0_0_15px_rgba(34,197,94,0.1)]' : 'bg-gray-800 text-gray-500'}`}>
          <ShieldCheck size={24} />
        </div>
        <div className="flex-1">
          <h4 className="font-bold text-sm text-white">Shield Engine {activeBlocksCount > 0 ? 'Active' : 'Idle'}</h4>
          <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">
            {activeBlocksCount} apps actively intercepted
          </p>
        </div>
        {activeBlocksCount > 0 && <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />}
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-orange-500 transition-colors">
            <Search size={16} />
          </div>
          <input 
            type="text" 
            placeholder="Search restricted apps..." 
            className="w-full bg-[#121212] border border-white/5 rounded-2xl pl-12 pr-4 py-4 text-sm text-white placeholder-gray-700 outline-none focus:border-white/10 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scroll-smooth">
          {(['all', 'blocked', 'scheduled'] as const).map(filter => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${
                activeFilter === filter 
                ? 'bg-[#FF5500] border-transparent text-white shadow-lg shadow-orange-900/20' 
                : 'bg-[#121212] border-white/5 text-gray-500 hover:border-white/10'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mb-8 overflow-hidden"
          >
            <form onSubmit={handleAdd} className="bg-[#1a1a1a] border border-orange-500/30 p-4 rounded-3xl flex items-center gap-3">
              <input 
                autoFocus
                type="text" 
                placeholder="Reddit, Discord, etc." 
                className="flex-1 bg-transparent border-none focus:ring-0 text-sm text-white outline-none"
                value={newAppName}
                onChange={(e) => setNewAppName(e.target.value)}
              />
              <button 
                type="button" 
                onClick={() => setShowAddForm(false)}
                className="p-2 text-gray-500 hover:text-white"
              >
                <X size={18} />
              </button>
              <button 
                type="submit"
                className="bg-[#FF5500] text-white px-4 py-2 rounded-2xl text-xs font-bold uppercase tracking-widest"
              >
                Add
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {filteredApps.length === 0 ? (
          <div className="text-center py-12 bg-[#121212] border border-dashed border-white/10 rounded-3xl">
            <p className="text-gray-600 text-sm italic font-medium">No matching apps found</p>
          </div>
        ) : (
          filteredApps.map((app) => {
            const Icon = IconMap[app.icon] || Smartphone;
            return (
              <motion.div 
                layout
                key={app.id}
                className="bg-[#121212] border border-white/5 rounded-3xl p-5 flex flex-col gap-4 group transition-all hover:border-white/10"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-colors ${
                      app.isBlocked ? 'bg-orange-500/10 text-orange-500 shadow-[0_0_15px_rgba(255,85,0,0.1)]' : 'bg-gray-800 text-gray-500'
                    }`}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white">{app.name}</h4>
                      <p className={`text-[9px] uppercase tracking-widest font-black ${app.isBlocked ? 'text-orange-500' : 'text-gray-600'}`}>
                        {app.isBlocked ? 'Shield Armed' : 'Unrestricted'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => onDeleteApp(app.id)}
                      className="p-2 text-gray-800 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                    <button 
                      onClick={() => onUpdateApp({...app, isBlocked: !app.isBlocked})}
                      className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${
                        app.isBlocked ? 'bg-orange-500' : 'bg-gray-800'
                      }`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-transform duration-300 ${
                        app.isBlocked ? 'translate-x-7' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>

                {/* Scheduling Section */}
                <div className="pt-4 border-t border-white/5 flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-gray-500 flex items-center gap-2 uppercase tracking-widest">
                      <Calendar size={12} className="text-gray-600" /> Auto-Enforcement
                    </span>
                    <button 
                      onClick={() => onUpdateApp({...app, isScheduled: !app.isScheduled})}
                      className={`w-10 h-5 rounded-full relative transition-colors duration-300 ${
                        app.isScheduled ? 'bg-blue-500/50' : 'bg-gray-800'
                      }`}
                    >
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-300 ${
                        app.isScheduled ? 'translate-x-5.5' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>
                  
                  {app.isScheduled && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="flex items-center gap-4 bg-[#0a0a0a] p-3 rounded-2xl border border-white/5 overflow-hidden"
                    >
                      <div className="flex-1">
                        <label className="text-[8px] uppercase font-bold text-gray-600 block mb-1">From</label>
                        <input 
                          type="time" 
                          value={app.startTime}
                          onChange={(e) => onUpdateApp({...app, startTime: e.target.value})}
                          className="bg-transparent text-white text-xs font-bold outline-none w-full"
                        />
                      </div>
                      <div className="h-4 w-px bg-white/10" />
                      <div className="flex-1">
                        <label className="text-[8px] uppercase font-bold text-gray-600 block mb-1">Until</label>
                        <input 
                          type="time" 
                          value={app.endTime}
                          onChange={(e) => onUpdateApp({...app, endTime: e.target.value})}
                          className="bg-transparent text-white text-xs font-bold outline-none w-full"
                        />
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>
      
      <div className="mt-12 text-center pb-12">
        <p className="text-[9px] text-gray-700 uppercase tracking-widest font-black leading-relaxed">
          Volt Shield intercepts tab switches and <br/>
          system-level focus bypassing.
        </p>
      </div>
    </motion.div>
  );
};

export default AppBlockerView;
