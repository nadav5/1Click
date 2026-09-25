import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="border-b border-[#c3c3c3] bg-[#e3e2e2] sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Wordmark & Tag */}
        <div className="flex items-center gap-4">
          <span className="text-xl sm:text-2xl font-bold uppercase tracking-[-0.02em] text-[#000000]">
            ACME STUDIO
          </span>
          <span className="text-[11px] uppercase font-medium tracking-[0.02em] px-2 py-0.5 border border-[#000000] text-[#000000] bg-[#fefefe]">
            AI E-COMMERCE ENGINE [V2.0]
          </span>
        </div>

        {/* Status Clusters */}
        <div className="flex items-center gap-3 sm:gap-6 text-[12px] uppercase font-medium tracking-[0.015em] text-[#000000]">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-[#000000]"></span>
            <span>KAFKA PIPELINE [ACTIVE]</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-[#666666]">
            <span>SERVICES [04]</span>
          </div>

          <div className="hidden sm:block border-r border-[#c3c3c3] h-4"></div>

          <span className="hidden sm:inline text-[#666666]">GALLERY EDITION</span>
        </div>

      </div>
    </header>
  );
};
