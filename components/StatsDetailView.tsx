
import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, BarChart3, Star, Clock, Flame, Calendar, Trophy } from 'lucide-react';
import { UserStats } from '../types';
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell, Tooltip, AreaChart, Area } from 'recharts';

interface StatsDetailViewProps {
  stats: UserStats;
  onBack: () => void;
}

const FOCUS_DISTRIBUTION = [
  { name: 'Morning', val: 65 },
  { name: 'Afternoon', val: 40 },
  { name: 'Night', val: 85 },
];

const StatsDetailView: React.FC<StatsDetailViewProps> = ({ stats, onBack }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 overflow-y-auto px-6 pt-12 pb-24"
    >
      <div className="flex items-center gap-4 mb-10">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400 hover:text-white transition-colors">
          <ChevronLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Performance</h1>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-0.5">Analytics Hub</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-[#121212] p-6 rounded-3xl border border-white/5">
          <Flame size={20} className="text-orange-500 mb-3" />
          <p className="text-3xl font-black">{stats.streak}</p>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Day Streak</p>
        </div>
        <div className="bg-[#121212] p-6 rounded-3xl border border-white/5">
          <Clock size={20} className="text-orange-500 mb-3" />
          <p className="text-3xl font-black">{Math.floor(stats.totalFocusTime / 60)}h</p>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Focus Hours</p>
        </div>
      </div>

      {/* Weekly Intensity Expanded */}
      <section className="mb-8">
        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 px-2 mb-4">Intensity Trend</h2>
        <div className="bg-[#121212] p-6 rounded-3xl border border-white/5">
          <div className="h-48 w-full mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.weeklyProgress}>
                <defs>
                  <linearGradient id="colorMin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF5500" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#FF5500" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#4a4a4a', fontSize: 10}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '12px', fontSize: '10px' }}
                />
                <Area type="monotone" dataKey="minutes" stroke="#FF5500" strokeWidth={3} fillOpacity={1} fill="url(#colorMin)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between items-center text-xs">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center text-green-500">
                    <Trophy size={14} />
                </div>
                <div>
                    <span className="text-gray-500 block">Peak Performance</span>
                    <span className="text-white font-bold">{stats.bestDay}</span>
                </div>
            </div>
          </div>
        </div>
      </section>

      {/* Habits Section */}
      <section className="mb-8">
        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 px-2 mb-4">Focus Distribution</h2>
        <div className="space-y-4">
          {FOCUS_DISTRIBUTION.map((item) => (
            <div key={item.name} className="bg-[#121212] p-4 rounded-2xl flex items-center justify-between border border-white/5">
              <span className="text-sm font-bold text-gray-400">{item.name}</span>
              <div className="flex-1 mx-6 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${item.val}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-orange-500 rounded-full"
                />
              </div>
              <span className="text-xs font-black text-white">{item.val}%</span>
            </div>
          ))}
        </div>
      </section>
      
      <div className="bg-[#FF5500] p-6 rounded-3xl text-white mb-8">
        <Star size={24} className="mb-4 fill-white" />
        <h3 className="text-xl font-bold mb-2">Focus Elite Tier</h3>
        <p className="text-white/80 text-sm leading-relaxed">
          You are in the top 5% of productive users this week. Bhargav, keep up this voltage.
        </p>
      </div>
    </motion.div>
  );
};

export default StatsDetailView;
