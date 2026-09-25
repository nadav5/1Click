import React, { useState } from 'react';
import { PlusCircle, Sparkles, X, CheckCircle2 } from 'lucide-react';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  storeId: string;
  categories: string[];
  onProductAdded: (product: any) => void;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({
  isOpen,
  onClose,
  storeId,
  categories,
  onProductAdded,
}) => {
  const [productUrl, setProductUrl] = useState('');
  const [category, setCategory] = useState(categories[0] || 'אלקטרוניקה וגאדג׳טים');
  const [customCategory, setCustomCategory] = useState('');
  const [profitMultiplier, setProfitMultiplier] = useState(2.2);
  const [customPrice, setCustomPrice] = useState<string>('');
  const [isFeatured, setIsFeatured] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successProduct, setSuccessProduct] = useState<any | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productUrl) return;

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessProduct(null);

    const selectedCategory = customCategory.trim() || category;

    // Visual step progression
    setCurrentStep('שולף נתוני מוצר, מפרט טכני ותמונות מאליאקספרס...');

    try {
      setTimeout(() => {
        setCurrentStep('מייצר קופירייטינג שיווקי, כותרות ממירות ו-FAQs בעברית...');
      }, 1200);

      setTimeout(() => {
        setCurrentStep('מחשב תמחור ומרווח רווח ומזריק לקטלוג החנות החיה...');
      }, 2400);

      const res = await fetch(`/api/stores/${storeId}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: productUrl,
          category: selectedCategory,
          profitMultiplier: Number(profitMultiplier),
          customPrice: customPrice ? Number(customPrice) : undefined,
          isFeatured,
        }),
      });

      const data = await res.json();
      if (data.success && data.data?.product) {
        setSuccessProduct(data.data.product);
        onProductAdded(data.data.product);
      } else {
        setErrorMsg(data.error || 'שגיאה בייבוא המוצר');
      }
    } catch (err) {
      console.error('Import error:', err);
      setErrorMsg('שגיאת תקשורת מול השרת בייבוא המוצר');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setProductUrl('');
    setCustomCategory('');
    setCustomPrice('');
    setSuccessProduct(null);
    setErrorMsg(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col text-right">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900">ייבוא מוצר חדש לחנות</h3>
              <p className="text-xs text-slate-500">הדבק קישור מאליאקספרס והמוצר יתווסף לקטלוג מיד</p>
            </div>
          </div>
          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {successProduct ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">המוצר נוסף בהצלחה לקטלוג!</h4>
              <p className="text-sm text-slate-600 max-w-sm mx-auto">
                "{successProduct.title}" כבר מופיע בחנות החיה שלך תחת קטגוריית <strong>{successProduct.category}</strong>.
              </p>

              <div className="flex items-center justify-center gap-3 pt-3">
                <button
                  onClick={resetForm}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition"
                >
                  ייבא מוצר נוסף +
                </button>
                <button
                  onClick={() => {
                    resetForm();
                    onClose();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition"
                >
                  סגור וצפה בחנות
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* AliExpress URL input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  קישור למוצר מאליאקספרס (AliExpress URL) *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://he.aliexpress.com/item/100500..."
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-left ltr"
                  dir="ltr"
                />
              </div>

              {/* Category selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    קטגוריה בחנות
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      setCustomCategory('');
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none bg-white"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    או צור קטגוריה חדשה
                  </label>
                  <input
                    type="text"
                    placeholder="למשל: ספורט וכושר"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs outline-none"
                  />
                </div>
              </div>

              {/* Pricing & Margin */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    מקדם רווח (Markup Multiplier)
                  </label>
                  <select
                    value={profitMultiplier}
                    onChange={(e) => setProfitMultiplier(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs outline-none bg-white font-semibold"
                  >
                    <option value={1.8}>x1.8 (מרווח רגיל)</option>
                    <option value={2.2}>x2.2 (מומלץ לדרופשיפינג)</option>
                    <option value={2.8}>x2.8 (רווחיות גבוהה)</option>
                    <option value={3.5}>x3.5 (מותג יוקרה)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    מחיר מכירה מותאם (₪ אופציונלי)
                  </label>
                  <input
                    type="number"
                    placeholder="לדוגמה: 179"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs outline-none font-semibold"
                  />
                </div>
              </div>

              {/* Featured Checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="featuredToggle"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="featuredToggle" className="text-xs text-slate-700 cursor-pointer font-medium">
                  הצג כמוצר מומלץ (Featured) בראש דף הבית
                </label>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium border border-red-200">
                  {errorMsg}
                </div>
              )}

              {/* Loading progress indicator */}
              {isLoading && (
                <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-2">
                  <div className="flex items-center gap-2 text-indigo-700 text-xs font-bold">
                    <span className="w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></span>
                    <span>מעבד מוצר מאליאקספרס...</span>
                  </div>
                  <p className="text-xs text-indigo-900 font-medium">{currentStep}</p>
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <span>מייבא מוצר... אנא המתן</span>
                ) : (
                  <>
                    <span>ייבא מוצר לקטלוג החנות</span>
                    <Sparkles className="w-4 h-4" />
                  </>
                )}
              </button>

            </form>
          )}
        </div>

      </div>
    </div>
  );
};
