
import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Star, Clock, AlertTriangle, ChevronRight } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, XAxis, Tooltip } from 'recharts';

interface SummaryReportViewProps {
  data: {
    duration: number;
    distrations: number;
  };
  onClose: () => void;
}

const MOCK_FOCUS_DATA = [
  { time: '0', focus: 30 },
  { time: '10', focus: 65 },
  { time: '20', focus: 85 },
  { time: '30', focus: 75 },
  { time: '40', focus: 95 },
  { time: '50', focus: 80 },
  { time: '60', focus: 90 },
];

const SummaryReportView: React.FC<SummaryReportViewProps> = ({ data, onClose }) => {
  const focusLevel = data.distrations === 0 ? 5 : data.distrations < 3 ? 4 : 3;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex-1 flex flex-col px-6 pt-16 pb-12 overflow-y-auto"
    >
      <div className="flex flex-col items-center mb-12">
        <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mb-6">
          <CheckCircle2 size={40} className="text-green-500" />
        </div>
        <h2 className="text-3xl font-bold mb-2">Volt Complete.</h2>
        <p className="text-gray-400">Another block for your empire.</p>
      </div>

      {/* Summary Stats Card */}
      <div className="bg-gradient-to-br from-[#121212] to-[#0a0a0a] border border-white/5 rounded-3xl p-6 mb-8 shadow-2xl">
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1 block">Time Locked</span>
            <div className="flex items-center">
              <Clock size={16} className="text-orange-500 mr-2" />
              <span className="text-xl font-bold">{Math.floor(data.duration / 60)}m</span>
            </div>
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1 block">Friction Triggers</span>
            <div className="flex items-center">
              <AlertTriangle size={16} className="text-orange-500 mr-2" />
              <span className="text-xl font-bold">{data.distrations}</span>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 block">Focus Consistency</span>
          <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_FOCUS_DATA}>
                <XAxis hide dataKey="time" />
                <Tooltip 
                    content={() => null} 
                    cursor={{ stroke: 'rgba(255,85,0,0.5)', strokeWidth: 1 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="focus" 
                  stroke="#FF5500" 
                  strokeWidth={3} 
                  dot={false}
                  animationDuration={2000}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex justify-between items-center pt-6 border-t border-white/5">
          <span className="text-xs font-bold text-gray-400">SESSION QUALITY</span>
          <div className="flex gap-1">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                size={14} 
                className={`${i < focusLevel ? 'text-orange-500 fill-orange-500' : 'text-gray-800'}`} 
              />
            ))}
          </div>
        </div>
      </div>

      {/* Leveling / Streak */}
      <div className="bg-[#1a1a1a] rounded-3xl p-6 mb-12 flex items-center justify-between border border-white/5">
        <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center mr-4">
                <span className="text-white font-black text-xs">LV.4</span>
            </div>
            <div>
                <h4 className="font-bold text-sm">Deep Focus Mastery</h4>
                <div className="w-32 h-1 bg-gray-800 rounded-full mt-2 overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '75%' }}
                        transition={{ delay: 0.5, duration: 1 }}
                        className="h-full bg-orange-500" 
                    />
                </div>
            </div>
        </div>
        <ChevronRight size={20} className="text-gray-600" />
      </div>

      <button 
        onClick={onClose}
        className="w-full py-5 bg-white text-black font-black uppercase tracking-[0.2em] rounded-full hover:scale-[0.98] transition-transform mt-auto"
      >
        Done for now
      </button>
    </motion.div>
  );
};

export default SummaryReportView;
