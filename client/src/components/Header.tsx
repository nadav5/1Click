import React from 'react';
import { Layers } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 h-[44px] w-full bg-white/80 backdrop-blur-md border-b border-[#d6d6d6]/80 transition-all">
      <div className="max-w-[980px] mx-auto h-full px-4 flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2.5">
          <div className="w-5 h-5 rounded-md bg-[#1d1d1f] flex items-center justify-center text-white text-[10px] font-bold">
            ✦
          </div>
          <span className="font-semibold text-[14px] tracking-tight text-[#1d1d1f]">
            Dropship AI Studio
          </span>
          <span className="text-[11px] text-[#707070] font-normal hidden sm:inline">
            — סטודיו לעיצוב חנויות
          </span>
        </div>

        {/* Status Indicators */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f5f5f7] border border-[#d6d6d6] text-[12px] font-normal text-[#1d1d1f]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34c759]"></span>
            <span>תשתית פעילה</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-[12px] text-[#707070]">
            <Layers className="w-3.5 h-3.5 text-[#707070]" />
            <span>4 שירותי מיקרו ב-Kafka</span>
          </div>
        </div>

      </div>
    </header>
  );
};
