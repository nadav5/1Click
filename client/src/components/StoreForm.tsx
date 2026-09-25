import React, { useState } from 'react';

interface StoreFormProps {
  onSubmit: (params: { productUrl: string; targetLanguage: string; designStyle: string }) => void;
  isLoading: boolean;
}

export const StoreForm: React.FC<StoreFormProps> = ({ onSubmit, isLoading }) => {
  const [productUrl, setProductUrl] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('he');
  const [designStyle, setDesignStyle] = useState('minimalist');
  const [error, setError] = useState<string | null>(null);

  const sampleUrls = [
    { label: 'TITANIUM SMARTWATCH [01]', url: 'https://www.aliexpress.com/item/1005006283921.html' },
    { label: 'ANC WIRELESS EARBUDS [02]', url: 'https://www.aliexpress.com/item/1005005829104.html' },
    { label: 'SHIATSU NECK MASSAGER [03]', url: 'https://www.aliexpress.com/item/1005007103829.html' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = productUrl.trim();
    if (!trimmed) {
      setError('PRODUCT URL IS REQUIRED');
      return;
    }

    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setError('URL MUST BEGIN WITH HTTP:// OR HTTPS://');
      return;
    }

    onSubmit({
      productUrl: trimmed,
      targetLanguage,
      designStyle,
    });
  };

  return (
    <div className="bg-[#fefefe] border border-[#000000] p-6 sm:p-10 transition-none" style={{ borderRadius: '3px' }}>
      
      {/* Editorial Header Block */}
      <div className="border-b border-[#000000] pb-6 mb-8 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.02em] font-medium text-[#666666] block mb-1">
            COLLECTION GENERATOR [01]
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-[-0.02em] text-[#000000]">
            SINGLE-PRODUCT STORE ENGINE
          </h2>
        </div>
        <p className="text-xs uppercase tracking-[0.015em] text-[#666666] max-w-sm">
          INPUT RAW ALIEXPRESS URL TO SYNTHESIZE FULL-BLEED EDITORIAL REACT STOREFRONT.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* 1. URL Input */}
        <div className="space-y-2">
          <label className="text-[12px] uppercase font-bold tracking-[0.015em] text-[#000000] block">
            ALIEXPRESS SOURCE URL
          </label>
          <input
            type="url"
            value={productUrl}
            onChange={(e) => setProductUrl(e.target.value)}
            placeholder="https://www.aliexpress.com/item/100500...html"
            className={`w-full bg-[#fefefe] border text-[#000000] text-sm px-4 py-3 placeholder:text-[#aeaaaa] outline-none transition-none ${
              error ? 'border-[#9b1b01]' : 'border-[#c3c3c3] focus:border-[#000000]'
            }`}
            style={{ borderRadius: '3px' }}
            disabled={isLoading}
          />

          {/* Quick Selectors */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="text-[11px] uppercase tracking-[0.02em] text-[#666666]">PRESETS:</span>
            {sampleUrls.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setProductUrl(s.url)}
                className="text-[11px] uppercase font-medium tracking-[0.015em] border border-[#c3c3c3] hover:border-[#000000] text-[#000000] px-2.5 py-1 bg-[#fefefe] transition-none"
                style={{ borderRadius: '3px' }}
                disabled={isLoading}
              >
                {s.label}
              </button>
            ))}
          </div>

          {error && (
            <p className="text-[11px] uppercase font-bold tracking-[0.02em] text-[#9b1b01] mt-1">{error}</p>
          )}
        </div>

        {/* 2. Options Grid: Language & Style */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          
          {/* Target Language */}
          <div className="space-y-2">
            <label className="text-[12px] uppercase font-bold tracking-[0.015em] text-[#000000] block">
              STOREFRONT LANGUAGE
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTargetLanguage('he')}
                className={`py-3 px-4 border text-[12px] uppercase font-medium tracking-[0.015em] flex items-center justify-between transition-none ${
                  targetLanguage === 'he'
                    ? 'border-[#000000] bg-[#000000] text-[#fefefe]'
                    : 'border-[#c3c3c3] bg-[#fefefe] text-[#000000] hover:border-[#000000]'
                }`}
                style={{ borderRadius: '3px' }}
                disabled={isLoading}
              >
                <span>עברית (RTL)</span>
                <span>{targetLanguage === 'he' ? '●' : '○'}</span>
              </button>

              <button
                type="button"
                onClick={() => setTargetLanguage('en')}
                className={`py-3 px-4 border text-[12px] uppercase font-medium tracking-[0.015em] flex items-center justify-between transition-none ${
                  targetLanguage === 'en'
                    ? 'border-[#000000] bg-[#000000] text-[#fefefe]'
                    : 'border-[#c3c3c3] bg-[#fefefe] text-[#000000] hover:border-[#000000]'
                }`}
                style={{ borderRadius: '3px' }}
                disabled={isLoading}
              >
                <span>ENGLISH (LTR)</span>
                <span>{targetLanguage === 'en' ? '●' : '○'}</span>
              </button>
            </div>
          </div>

          {/* Design Style */}
          <div className="space-y-2">
            <label className="text-[12px] uppercase font-bold tracking-[0.015em] text-[#000000] block">
              DESIGN ARCHITECTURE
            </label>
            <select
              value={designStyle}
              onChange={(e) => setDesignStyle(e.target.value)}
              className="w-full bg-[#fefefe] border border-[#c3c3c3] focus:border-[#000000] text-[#000000] text-[13px] uppercase font-medium tracking-[0.015em] py-3 px-4 outline-none transition-none"
              style={{ borderRadius: '3px' }}
              disabled={isLoading}
            >
              <option value="minimalist">ACME EDITORIAL GALLERY (ARCHITECTURAL MONOCHROME)</option>
              <option value="luxury">PREMIUM HIGH-END CERAMICS & HARDWARE</option>
              <option value="aggressive">DIRECT-RESPONSE HIGH-CONVERSION</option>
              <option value="modern">CONTEMPORARY INDUSTRIAL TECH</option>
            </select>
          </div>

        </div>

        {/* Ghost Button with Arrow */}
        <div className="pt-4 border-t border-[#c3c3c3]">
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-4 px-6 text-[13px] uppercase font-bold tracking-[0.02em] border border-[#000000] flex items-center justify-center gap-2 transition-none ${
              isLoading
                ? 'bg-[#c3c3c3] text-[#666666] border-[#c3c3c3] cursor-not-allowed'
                : 'bg-[#000000] text-[#fefefe] hover:bg-[#fefefe] hover:text-[#000000]'
            }`}
            style={{ borderRadius: '3px' }}
          >
            {isLoading ? (
              <span>PUBLISHING TASK TO KAFKA BROKER [0/4]...</span>
            ) : (
              <span>INITIALIZE STORE SYNTHESIS →</span>
            )}
          </button>
        </div>

      </form>
    </div>
  );
};
