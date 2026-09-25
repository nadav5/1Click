import React, { useState } from 'react';
import { ArrowLeft, Globe, Palette, Link2, Sparkles, CheckCircle2 } from 'lucide-react';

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
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
      {/* Background glow decorative */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="space-y-6 relative z-10">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <span>צור חנות ממירה מאליאקספרס ב-30 שניות</span>
            <span className="text-xs bg-indigo-500/20 text-indigo-400 font-bold px-2.5 py-1 rounded-full border border-indigo-500/30">
              AI Microservices
            </span>
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            הדבק קישור, בחר שפה וסגנון עיצובי – והמערכת תחלץ נתונים, תייצר קופי שיווקי, תעבד תמונות ותרכיב חנות React מלאה.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. URL Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Link2 className="w-4 h-4 text-indigo-400" />
              <span>קישור מוצר מ-AliExpress</span>
            </label>
            <div className="relative">
              <input
                type="url"
                value={productUrl}
                onChange={(e) => setProductUrl(e.target.value)}
                placeholder="https://www.aliexpress.com/item/100500...html"
                className="w-full bg-slate-950/80 border border-slate-700/80 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-2xl py-3.5 px-4 text-white text-sm placeholder:text-slate-500 transition outline-none"
                disabled={isLoading}
              />
            </div>

            {/* Quick Sample Links */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-slate-500">דוגמאות מהירות לבדיקה:</span>
              {sampleUrls.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setProductUrl(s.url)}
                  className="text-xs bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg border border-slate-700 transition"
                  disabled={isLoading}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {error && (
              <p className="text-xs font-medium text-red-400 mt-1">{error}</p>
            )}
          </div>

          {/* 2. Options Grid: Language & Style */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Target Language */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Globe className="w-4 h-4 text-indigo-400" />
                <span>שפת יעד לחנות</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTargetLanguage('he')}
                  className={`p-3 rounded-2xl border text-sm font-bold flex items-center justify-between transition ${
                    targetLanguage === 'he'
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                  disabled={isLoading}
                >
                  <span>עברית (RTL)</span>
                  {targetLanguage === 'he' && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                </button>

                <button
                  type="button"
                  onClick={() => setTargetLanguage('en')}
                  className={`p-3 rounded-2xl border text-sm font-bold flex items-center justify-between transition ${
                    targetLanguage === 'en'
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                  disabled={isLoading}
                >
                  <span>English (LTR)</span>
                  {targetLanguage === 'en' && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                </button>
              </div>
            </div>

            {/* Design Style */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Palette className="w-4 h-4 text-indigo-400" />
                <span>סגנון עיצובי (Master Prompt)</span>
              </label>
              <select
                value={designStyle}
                onChange={(e) => setDesignStyle(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-700/80 focus:border-indigo-500 rounded-2xl py-3 px-4 text-white text-sm outline-none"
                disabled={isLoading}
              >
                <option value="minimalist">נקי ומינימליסטי (Modern Minimalist)</option>
                <option value="aggressive">אגרסיבי ומניע לפעולה (Direct-Response Sale)</option>
                <option value="luxury">יוקרתי ומוזהב (Luxury Premium Brand)</option>
                <option value="modern">טכנולוגי מתקדם (Modern Tech)</option>
              </select>
            </div>

          </div>

          {/* Submit Action Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-4 px-6 rounded-2xl font-black text-base flex items-center justify-center gap-3 transition shadow-xl ${
              isLoading
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-indigo-500/25 hover:shadow-indigo-500/40 transform hover:-translate-y-0.5'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                <span>מזרים משימה ל-Kafka Pipeline...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-indigo-200" />
                <span>התחל בבניית החנות עכשיו</span>
                <ArrowLeft className="w-5 h-5" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
