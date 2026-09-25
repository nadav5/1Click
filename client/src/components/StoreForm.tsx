import React, { useState } from 'react';
import { ArrowLeft, Globe, Palette, Link2, Sparkles, Check } from 'lucide-react';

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
    { label: 'שעון חכם טיטניום', url: 'https://www.aliexpress.com/item/1005006283921.html' },
    { label: 'אוזניות ANC אלחוטיות', url: 'https://www.aliexpress.com/item/1005005829104.html' },
    { label: 'מכשיר עיסוי צוואר שיאצו', url: 'https://www.aliexpress.com/item/1005007103829.html' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = productUrl.trim();
    if (!trimmed) {
      setError('אנא הזן קישור למוצר מאליאקספרס');
      return;
    }

    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setError('הקישור חייב להתחיל ב-https:// או http://');
      return;
    }

    onSubmit({
      productUrl: trimmed,
      targetLanguage,
      designStyle,
    });
  };

  return (
    <div className="bg-[#ffffff] border border-[#d6d6d6] rounded-[24px] p-8 sm:p-12 transition-all">
      <div className="max-w-[720px] mx-auto text-center space-y-3 mb-10">
        <h1 className="text-[36px] sm:text-[48px] font-semibold text-[#1d1d1f] tracking-tight leading-[1.1]">
          חנות מותג יוקרתית. בלחיצה אחת.
        </h1>
        <p className="text-[17px] text-[#707070] leading-[1.47] font-normal">
          הדבק קישור מאליאקספרס, וה-AI יבנה עבורך עמוד מכירה שלם, מעוצב, ממיר ובעברית מלאה.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-[720px] mx-auto space-y-8">
        
        {/* URL Input */}
        <div className="space-y-3">
          <label className="text-[14px] font-medium text-[#1d1d1f] block text-right">
            קישור מוצר מ-AliExpress
          </label>
          <div className="relative">
            <input
              type="url"
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              placeholder="https://he.aliexpress.com/item/..."
              className="w-full bg-[#ffffff] border border-[#d6d6d6] focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 rounded-[14px] py-3.5 px-4 text-[#1d1d1f] text-[15px] placeholder:text-[#858585] transition outline-none"
              disabled={isLoading}
            />
          </div>

          {/* Quick Examples */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[13px]">
            <span className="text-[#707070]">דוגמאות מהירות:</span>
            {sampleUrls.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setProductUrl(s.url)}
                className="bg-[#f5f5f7] hover:bg-[#e2e2e5] text-[#1d1d1f] px-3 py-1 rounded-full text-[12px] transition"
                disabled={isLoading}
              >
                {s.label}
              </button>
            ))}
          </div>

          {error && (
            <p className="text-[13px] font-normal text-[#d70015] mt-1.5">{error}</p>
          )}
        </div>

        {/* Options Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          
          {/* Target Language */}
          <div className="space-y-2">
            <label className="text-[13px] font-medium text-[#707070] block text-right">
              שפת יעד לחנות
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTargetLanguage('he')}
                className={`flex-1 py-2.5 px-4 rounded-full text-[14px] font-normal transition flex items-center justify-center gap-1.5 ${
                  targetLanguage === 'he'
                    ? 'bg-[#1d1d1f] text-white shadow-sm'
                    : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e2e2e5]'
                }`}
                disabled={isLoading}
              >
                {targetLanguage === 'he' && <Check className="w-3.5 h-3.5" />}
                <span>עברית (RTL)</span>
              </button>

              <button
                type="button"
                onClick={() => setTargetLanguage('en')}
                className={`flex-1 py-2.5 px-4 rounded-full text-[14px] font-normal transition flex items-center justify-center gap-1.5 ${
                  targetLanguage === 'en'
                    ? 'bg-[#1d1d1f] text-white shadow-sm'
                    : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e2e2e5]'
                }`}
                disabled={isLoading}
              >
                {targetLanguage === 'en' && <Check className="w-3.5 h-3.5" />}
                <span>English (LTR)</span>
              </button>
            </div>
          </div>

          {/* Design Style */}
          <div className="space-y-2">
            <label className="text-[13px] font-medium text-[#707070] block text-right">
              סגנון עיצובי
            </label>
            <select
              value={designStyle}
              onChange={(e) => setDesignStyle(e.target.value)}
              className="w-full bg-[#f5f5f7] border border-[#d6d6d6] focus:border-[#0071e3] rounded-[14px] py-2.5 px-3 text-[#1d1d1f] text-[14px] outline-none transition"
              disabled={isLoading}
            >
              <option value="minimalist">גלריה נקייה (Apple Minimalist)</option>
              <option value="luxury">יוקרתי ומוזהב (Luxury Premium)</option>
              <option value="aggressive">מכירתי וממוקד המרה (Direct-Response)</option>
              <option value="modern">טכנולוגי מתקדם (Modern Tech)</option>
            </select>
          </div>

        </div>

        {/* Apple Filled Primary Action Button */}
        <div className="pt-4 flex justify-center">
          <button
            type="submit"
            disabled={isLoading}
            className={`min-w-[240px] rounded-full py-[11px] px-[21px] font-normal text-[15px] flex items-center justify-center gap-2 transition duration-200 ${
              isLoading
                ? 'bg-[#e2e2e5] text-[#858585] cursor-not-allowed'
                : 'bg-[#0071e3] hover:bg-[#0077ed] active:bg-[#0066cc] text-white'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>מייצר חנות ב-AI...</span>
              </>
            ) : (
              <>
                <span>בנה את החנות עכשיו</span>
                <ArrowLeft className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
};
