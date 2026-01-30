
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Plus, CheckCircle2, Circle, Flame, TrendingUp, Ghost, Sparkles } from 'lucide-react';
import { UserStats, Task, AICoachMessage } from '../types';
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell } from 'recharts';
import { supabase } from '../lib/supabase';

interface DashboardViewProps {
  userName: string;
  stats: UserStats;
  tasks: Task[];
  aiBriefing: AICoachMessage | null;
  isAiLoading: boolean;
  onStartClick: () => void;
  onAddTask: (title: string) => void;
  onToggleTask: (id: string) => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({ 
  userName, stats, tasks, aiBriefing, isAiLoading, onStartClick, onAddTask, onToggleTask 
}) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const isMock = supabase.isMock;

  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      onAddTask(newTaskTitle.trim());
      setNewTaskTitle('');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 flex flex-col relative h-full overflow-hidden"
    >
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto px-6 pt-12 pb-40">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Morning, {userName}</h1>
            <div className="flex items-center gap-3 mt-1">
              <p className="text-gray-400 flex items-center">
                <Flame size={16} className="text-orange-500 mr-1" />
                <span className="font-semibold text-orange-500">{stats.streak} Day Streak</span>
              </p>
              <div className="w-1 h-1 bg-gray-800 rounded-full" />
              <div className="flex items-center">
                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isMock ? 'bg-blue-500 animate-pulse' : 'bg-green-500 animate-pulse'}`} />
                <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest flex items-center">
                  {isMock ? 'Local' : 'Cloud'} Mode
                </p>
              </div>
            </div>
          </div>
          <div className="w-16 h-16 rounded-full border-4 border-orange-500 flex items-center justify-center bg-[#121212] glow-orange shrink-0">
            <Zap size={24} className="text-orange-500 fill-orange-500" />
          </div>
        </div>

        {/* AI Coach Card */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-5 mb-8 border-orange-500/10"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-500">
              <Sparkles size={12} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500">AI Briefing</span>
          </div>
          {isAiLoading ? (
            <div className="animate-pulse space-y-2">
              <div className="h-4 bg-white/5 rounded w-3/4" />
              <div className="h-4 bg-white/5 rounded w-1/2" />
            </div>
          ) : aiBriefing ? (
            <div>
              <p className="text-sm font-medium text-white mb-2 leading-relaxed">
                {aiBriefing.plan}
              </p>
              <p className="text-xs text-gray-500 italic">
                "{aiBriefing.motivation}"
              </p>
            </div>
          ) : (
            <p className="text-xs text-gray-600">Add a goal to generate your daily strategy.</p>
          )}
        </motion.div>

        <button 
          onClick={onStartClick}
          className="w-full h-32 rounded-3xl bg-gradient-to-br from-[#FF5500] to-[#FF8800] p-6 text-left relative overflow-hidden group shadow-xl shadow-orange-900/20 mb-8 active:scale-[0.98] transition-all"
        >
          <div className="relative z-10 flex flex-col h-full justify-between">
            <span className="text-white/80 font-medium uppercase tracking-widest text-xs">Enter High Voltage</span>
            <span className="text-2xl font-bold text-white leading-tight">Start New Focus<br/>Session</span>
          </div>
          <Zap className="absolute right-[-10px] bottom-[-10px] w-32 h-32 text-white/10 rotate-12 group-hover:scale-110 transition-transform duration-500" />
        </button>

        <section className="mb-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-4 flex items-center">
            <TrendingUp size={14} className="mr-2" /> Intensity Trend
          </h2>
          <div className="bg-[#121212] p-5 rounded-3xl border border-white/5">
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.weeklyProgress}>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#4a4a4a', fontSize: 10 }} />
                  <Bar dataKey="minutes" radius={[4, 4, 4, 4]}>
                    {stats.weeklyProgress.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === stats.weeklyProgress.length - 1 ? '#FF5500' : '#2a2a2a'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500">Goal Inventory</h2>
            <span className="text-xs text-gray-400 font-medium px-2 py-1 bg-white/5 rounded-lg">
              {tasks.filter(t => t.completed).length} / {tasks.length}
            </span>
          </div>
          
          <div className="space-y-3">
            {tasks.length === 0 ? (
              <div className="bg-[#121212] border border-dashed border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center text-gray-600">
                <Ghost size={32} className="mb-2 opacity-50" />
                <p className="text-sm italic font-medium">Capture your first goal</p>
              </div>
            ) : (
              tasks.map(task => (
                <motion.div layout key={task.id}
                  onClick={() => onToggleTask(task.id)}
                  className={`p-4 rounded-2xl flex items-center transition-all cursor-pointer border ${
                    task.completed ? 'bg-[#121212] opacity-40 border-transparent' : 'bg-[#1a1a1a] border-white/5 active:scale-[0.98]'
                  }`}
                >
                  {task.completed ? <CheckCircle2 size={20} className="text-green-500 mr-3 shrink-0" /> : <Circle size={20} className="text-gray-600 mr-3 shrink-0" />}
                  <span className={`text-sm font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-200'}`}>{task.title}</span>
                </motion.div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Quick Capture - Positioned relative to the DashboardView container */}
      <div className="absolute bottom-6 left-6 right-6 z-[60] pointer-events-none">
        <form 
          onSubmit={handleSubmitTask} 
          className="glass border border-white/10 rounded-full p-2 flex items-center shadow-2xl ring-4 ring-black/50 backdrop-blur-2xl pointer-events-auto"
        >
          <input 
            type="text" 
            placeholder="Quick Capture..." 
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm pl-4 text-white outline-none"
            value={newTaskTitle} 
            onChange={(e) => setNewTaskTitle(e.target.value)} 
          />
          <button type="submit" className="w-10 h-10 rounded-full bg-[#FF5500] flex items-center justify-center text-white active:scale-90 shadow-lg shrink-0 transition-transform">
            <Plus size={20} />
          </button>
        </form>
      </div>
    </motion.div>
  );
};

export default DashboardView;
