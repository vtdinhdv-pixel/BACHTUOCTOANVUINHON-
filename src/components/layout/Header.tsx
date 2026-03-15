import React from 'react';
import { Calculator, Mountain, Settings as SettingsIcon } from 'lucide-react';

interface HeaderProps {
  setCurrentView: (view: 'dashboard' | 'subject' | 'quiz' | 'tutor' | 'history') => void;
  setIsSidebarOpen: (open: boolean) => void;
  mountainHeight: number;
}

export const Header: React.FC<HeaderProps> = ({ setCurrentView, setIsSidebarOpen, mountainHeight }) => (
  <header className="sticky top-0 z-30 w-full glass backdrop-blur-md">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setCurrentView('dashboard')}>
        <div className="w-10 h-10 bg-gradient-premium rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
          <Calculator size={24} />
        </div>
        <h1 className="text-xl font-bold text-gradient-blue">
          A Toán
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
        >
          <SettingsIcon size={20} />
        </button>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-orange-50 text-orange-700 rounded-full text-sm font-medium border border-orange-100 shadow-sm animate-float">
          <Mountain size={16} />
          <span>{mountainHeight}m</span>
        </div>
      </div>
    </div>
  </header>
);
