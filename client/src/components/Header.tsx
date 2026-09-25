import React from 'react';
import { Sparkles, Activity, Layers } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-lg tracking-tight text-white">Dropship AI Studio</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                v2.0 Astra
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">מחולל חנויות איקומרס ממירות מקישורי אליאקספרס</p>
          </div>
        </div>

        {/* Microservices Status Indicator */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Kafka & Microservices Active</span>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs text-slate-400">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>4 Pipeline Workers</span>
          </div>
        </div>

      </div>
    </header>
  );
};
