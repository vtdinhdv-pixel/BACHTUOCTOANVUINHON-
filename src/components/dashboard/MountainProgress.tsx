import React from 'react';
import { motion } from 'motion/react';
import { Mountain, Flag, Trophy } from 'lucide-react';

interface MountainProgressProps {
  height: number; // current height in meters
  targetHeight: number; // target for this stage
}

export const MountainProgress: React.FC<MountainProgressProps> = ({ height, targetHeight }) => {
  const percentage = Math.min(Math.max((height / targetHeight) * 100, 0), 100);

  return (
    <div className="relative w-full h-48 bg-gradient-to-b from-blue-50/50 to-white rounded-[2rem] overflow-hidden border border-slate-100 shadow-inner p-6">
      {/* Background Mountain SVG */}
      <svg viewBox="0 0 400 200" className="absolute bottom-0 left-0 w-full h-full opacity-10 pointer-events-none" preserveAspectRatio="none">
        <path d="M0,200 L150,50 L250,120 L350,20 L400,200 Z" fill="currentColor" className="text-premium-blue" />
      </svg>

      {/* Path Line */}
      <svg viewBox="0 0 400 100" className="absolute bottom-10 left-0 w-full h-20" preserveAspectRatio="none">
        <motion.path 
          d="M20,80 Q100,20 200,60 T380,30" 
          fill="none" 
          stroke="#e2e8f0" 
          strokeWidth="4" 
          strokeLinecap="round"
          strokeDasharray="8 8"
        />
        <motion.path 
          d="M20,80 Q100,20 200,60 T380,30" 
          fill="none" 
          stroke="url(#mountainGradient)" 
          strokeWidth="6" 
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: percentage / 100 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="mountainGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
      </svg>

      {/* Labels & Icons */}
      <div className="relative z-10 flex flex-col h-full justify-between">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 text-premium-blue rounded-xl">
              <Mountain size={20} />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Hành trình leo núi</div>
              <div className="text-xl font-black text-slate-900">{height}m / {targetHeight}m</div>
            </div>
          </div>
          
          {percentage >= 100 ? (
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="p-2 bg-emerald-100 text-emerald-600 rounded-xl"
            >
              <Trophy size={24} />
            </motion.div>
          ) : (
            <div className="p-2 bg-slate-100 text-slate-400 rounded-xl">
              <Flag size={20} />
            </div>
          )}
        </div>

        {/* Progress Display */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-tighter text-slate-400">
            <span>Bắt đầu</span>
            <span>Đỉnh núi</span>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              className="h-full bg-gradient-premium rounded-full"
            />
          </div>
        </div>
      </div>

      {/* Animated Hiker */}
      <motion.div 
        className="absolute bottom-12 left-0 w-8 h-8 flex items-center justify-center text-premium-blue"
        initial={{ left: "20px" }}
        animate={{ left: `${20 + (percentage * 3.4)}px` }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      >
        <div className="relative">
          <motion.div 
            animate={{ y: [0, -3, 0] }}
            transition={{ repeat: Infinity, duration: 0.6 }}
          >
            🚶‍♂️
          </motion.div>
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-white px-2 py-0.5 rounded-full shadow-md text-[8px] font-black border border-slate-100 whitespace-nowrap">
            Cố lên!
          </div>
        </div>
      </motion.div>
    </div>
  );
};
