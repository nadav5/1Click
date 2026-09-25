import React, { useState } from 'react';
import { Copy, Check, ExternalLink, Globe, Smartphone, Tablet, Monitor } from 'lucide-react';

interface LiveStoreBarProps {
  storeName: string;
  storeSlug: string;
  productsCount: number;
  categoriesCount: number;
  previewDevice: 'desktop' | 'tablet' | 'mobile';
  onChangeDevice: (device: 'desktop' | 'tablet' | 'mobile') => void;
  onRefreshPreview: () => void;
}

export const LiveStoreBar: React.FC<LiveStoreBarProps> = ({
  storeName,
  storeSlug,
  productsCount,
  categoriesCount,
  previewDevice,
  onChangeDevice,
  onRefreshPreview,
}) => {
  const [copied, setCopied] = useState(false);

  const storeUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/store/${storeSlug}`
    : `/store/${storeSlug}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-sm space-y-4">
      
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Left / Brand Info */}
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white flex items-center justify-center font-black text-xl shadow-md">
            ✦
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">{storeName}</h2>
              <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>חנות פעילה באוויר</span>
              </span>
            </div>

            <p className="text-xs text-slate-500 mt-0.5">
              <span>{productsCount} מוצרים בקטלוג</span>
              <span className="mx-1.5 opacity-40">•</span>
              <span>{categoriesCount} קטגוריות</span>
              <span className="mx-1.5 opacity-40">•</span>
              <span>מוכנה למכירה מיידית</span>
            </p>
          </div>
        </div>

        {/* Right: Shareable Link & Actions */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          
          {/* Copy link bar */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 max-w-xs truncate" dir="ltr">
            <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{storeUrl}</span>
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopyLink}
            className={`py-2 px-3.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 hover:bg-black text-white'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>הועתק ללוח!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>העתק קישור</span>
              </>
            )}
          </button>

          {/* Open in new tab */}
          <a
            href={`/store/${storeSlug}`}
            target="_blank"
            rel="noreferrer"
            className="py-2 px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center gap-1.5"
          >
            <span>פתח חנות</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

        </div>

      </div>

      {/* Bottom: Responsive Device Switcher for Preview */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-slate-500 font-medium hidden sm:inline">
          תצוגה מקדימה חיה של חנות המכירה:
        </span>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl mx-auto sm:mx-0">
          <button
            onClick={() => onChangeDevice('desktop')}
            className={`py-1.5 px-3 rounded-lg font-bold flex items-center gap-1.5 transition ${
              previewDevice === 'desktop'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>מחשב</span>
          </button>

          <button
            onClick={() => onChangeDevice('tablet')}
            className={`py-1.5 px-3 rounded-lg font-bold flex items-center gap-1.5 transition ${
              previewDevice === 'tablet'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            <span>טאבלט</span>
          </button>

          <button
            onClick={() => onChangeDevice('mobile')}
            className={`py-1.5 px-3 rounded-lg font-bold flex items-center gap-1.5 transition ${
              previewDevice === 'mobile'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>מובייל</span>
          </button>
        </div>

        <button
          onClick={onRefreshPreview}
          className="text-indigo-600 hover:text-indigo-700 font-bold text-xs hidden sm:inline"
        >
          רענן תצוגה ⟳
        </button>
      </div>

    </div>
  );
};
