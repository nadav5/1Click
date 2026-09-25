import React, { useRef, useState } from 'react';
import { ExternalLink, RefreshCw, Eye } from 'lucide-react';

interface ShopifyStorePreviewProps {
  storeSlug: string;
  device: 'desktop' | 'tablet' | 'mobile';
  refreshKey: number;
  onRefresh: () => void;
}

export const ShopifyStorePreview: React.FC<ShopifyStorePreviewProps> = ({
  storeSlug,
  device,
  refreshKey,
  onRefresh,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isIframeLoading, setIsIframeLoading] = useState(true);

  // Device width constraints
  const getContainerWidth = () => {
    switch (device) {
      case 'mobile':
        return 'max-w-[390px] h-[780px] rounded-[44px] border-[10px] border-slate-900 shadow-2xl';
      case 'tablet':
        return 'max-w-[768px] h-[820px] rounded-[32px] border-[8px] border-slate-800 shadow-2xl';
      case 'desktop':
      default:
        return 'w-full h-[850px] rounded-2xl border border-slate-200/80 shadow-md';
    }
  };

  const storeUrl = `/store/${storeSlug}?v=${refreshKey}`;

  return (
    <div className="rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-7 shadow-sm space-y-4">
      
      {/* Preview Header Bar */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-indigo-600" />
          <h3 className="font-bold text-base text-slate-900">תצוגה מקדימה חיה של חנות המכירה</h3>
          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold">
            {device === 'mobile' ? 'מובייל (iPhone)' : device === 'tablet' ? 'טאבלט (iPad)' : 'דסקטופ'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIsIframeLoading(true);
              onRefresh();
            }}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition text-xs font-bold flex items-center gap-1 cursor-pointer"
            title="רענן תצוגה"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isIframeLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">רענן</span>
          </button>

          <a
            href={`/store/${storeSlug}`}
            target="_blank"
            rel="noreferrer"
            className="py-1.5 px-3 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
          >
            <span>פתח בחלון מלא</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Browser Frame Container */}
      <div className="bg-slate-100/80 rounded-2xl p-3 sm:p-6 flex items-center justify-center min-h-[600px] overflow-hidden">
        <div className={`relative transition-all duration-300 w-full overflow-hidden bg-white ${getContainerWidth()}`}>
          
          {isIframeLoading && (
            <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center space-y-3">
              <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs font-bold text-slate-600">טוען את החנות החיה...</p>
            </div>
          )}

          <iframe
            ref={iframeRef}
            key={refreshKey}
            src={storeUrl}
            title="Live Dropshipping Storefront"
            onLoad={() => setIsIframeLoading(false)}
            className="w-full h-full border-0 rounded-inherit"
          />

        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
        <span>החנות אינטראקטיבית לחלוטין: תוכל ללחוץ על מוצרים, להוסיף לעגלה ולבדוק את תהליך הצ'קאאוט.</span>
        <span className="font-mono">URL: /store/{storeSlug}</span>
      </div>

    </div>
  );
};
