import React from 'react';
import { Palette, Check, Sparkles } from 'lucide-react';

export interface ThemeOption {
  id: string;
  name: string;
  category: string;
  tagline: string;
  bgHex: string;
  accentHex: string;
  contrastHex: string;
  borderStyle: string;
  bestFor: string;
  previewBg: string;
  textColor: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'luxury_editorial',
    name: 'Luxury Editorial',
    category: 'יוקרה שקטה & אדיטוריאל',
    tagline: 'שמפניה חמימה, שיש אלבסטר ונגיעות ברונזה עדינות',
    bgHex: '#FAF7F2',
    accentHex: '#C5A880',
    contrastHex: '#1C1917',
    borderStyle: 'border-[#EAE5DD]',
    bestFor: 'ביוטי, טיפוח, תכשיטים, פריטי עיצוב לבית, אופנה עילית',
    previewBg: 'from-[#FAF0E4] to-[#FAF7F2]',
    textColor: 'text-[#1C1917]',
  },
  {
    id: 'modern_minimal',
    name: 'Modern Minimalist',
    category: 'טכנולוגיה & זכוכית אפל',
    tagline: 'צפחה ערפילית חכמה, אפקטי זכוכית שקופה וכחול ספיר',
    bgHex: '#F4F5F7',
    accentHex: '#0071E3',
    contrastHex: '#0F172A',
    borderStyle: 'border-slate-200',
    bestFor: 'אלקטרוניקה, גאדג׳טים, פתרונות חכמים, ספורט וכושר',
    previewBg: 'from-[#EBF2FE] to-[#F4F6F9]',
    textColor: 'text-[#0F172A]',
  },
  {
    id: 'neo_brutalist',
    name: 'Neo-Brutalist',
    category: 'סטריטוור & המרות מהירות',
    tagline: 'קווי מתאר שחורים בולטים, צלליות עמוקות וצהוב ניאון',
    bgHex: '#FFFDF8',
    accentHex: '#D4FF00',
    contrastHex: '#000000',
    borderStyle: 'border-black border-2',
    bestFor: 'טרנדים מטיקטוק, מוצרי ויראל, אופנת רחוב, קניות אימפולס',
    previewBg: 'from-[#FFF5DD] to-[#FFFDF8]',
    textColor: 'text-black',
  },
  {
    id: 'dark_luxe',
    name: 'Dark Luxe Midnight',
    category: 'יוקרת חצות & אלקטרוניקה',
    tagline: 'שחור אובסידיאן עמוק, זכוכית כהה וזוהר אמרלד/ציאן',
    bgHex: '#0B0F17',
    accentHex: '#10B981',
    contrastHex: '#F8FAFC',
    borderStyle: 'border-slate-700/60',
    bestFor: 'גיימינג, גאדג׳טים מתקדמים, מוצרי רכב, לייפסטייל לילי',
    previewBg: 'from-[#162438] to-[#0B0F17]',
    textColor: 'text-white',
  },
];

interface ThemeGalleryProps {
  currentTheme: string;
  onSelectTheme: (themeId: string) => Promise<void>;
  isUpdating?: boolean;
}

export const ThemeGallery: React.FC<ThemeGalleryProps> = ({
  currentTheme,
  onSelectTheme,
  isUpdating = false,
}) => {
  return (
    <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
      
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
            <Palette className="w-4 h-4" />
            <span>סגנונות בהשראת Refero Design Showcase</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            עיצוב ואווירת החנות
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            לא לבן שטוח ומשעמם! בחר סגנון מעוצב ויוקרתי המותאם לקהל היעד שלך – השינוי מוחל על כל החנות מיד.
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 self-start sm:self-auto">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>4 סגנונות פרמיום</span>
        </div>
      </div>

      {/* Theme Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {THEME_OPTIONS.map((t) => {
          const isActive = currentTheme === t.id;

          return (
            <div
              key={t.id}
              onClick={() => !isUpdating && onSelectTheme(t.id)}
              className={`relative rounded-2xl p-4 cursor-pointer transition-all duration-300 flex flex-col justify-between border ${
                isActive
                  ? 'border-indigo-600 shadow-md ring-2 ring-indigo-500/20 translate-y-[-2px]'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
              }`}
              style={{ background: t.bgHex }}
            >
              {/* Top Preview Strip */}
              <div>
                <div className={`h-24 rounded-xl mb-3 bg-gradient-to-br ${t.previewBg} p-3 flex flex-col justify-between border ${t.borderStyle}`}>
                  <div className="flex items-center justify-between">
                    <span
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ background: t.accentHex }}
                    ></span>
                    {isActive && (
                      <span className="flex items-center gap-1 text-[10px] font-bold bg-indigo-600 text-white px-2 py-0.5 rounded-full">
                        <Check className="w-3 h-3" />
                        <span>פעיל</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div
                      className="h-2 w-16 rounded-full"
                      style={{ background: t.contrastHex, opacity: 0.7 }}
                    ></div>
                    <div
                      className="h-1.5 w-24 rounded-full"
                      style={{ background: t.contrastHex, opacity: 0.3 }}
                    ></div>
                  </div>
                </div>

                {/* Theme Info */}
                <div className="space-y-1 text-right">
                  <span className="text-[11px] font-bold text-indigo-600 block">
                    {t.category}
                  </span>
                  <h3 className={`text-base font-bold ${t.textColor}`}>
                    {t.name}
                  </h3>
                  <p className="text-xs text-slate-500 leading-snug">
                    {t.tagline}
                  </p>
                </div>
              </div>

              {/* Footer with Swatches & Action */}
              <div className="pt-4 mt-3 border-t border-black/5 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>מומלץ ל:</span>
                  <span className="font-semibold text-slate-700 truncate max-w-[130px]" title={t.bestFor}>
                    {t.bestFor.split(',')[0]}
                  </span>
                </div>

                <button
                  disabled={isUpdating}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-white/80 hover:bg-white text-slate-800 border border-slate-200 shadow-2xs'
                  }`}
                >
                  {isActive ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>העיצוב הפעיל</span>
                    </>
                  ) : (
                    <span>הפעל עיצוב זה</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
