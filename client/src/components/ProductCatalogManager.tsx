import React, { useState } from 'react';
import { Package, Plus, Trash2, Star, ExternalLink, Sparkles } from 'lucide-react';

interface ProductItem {
  id: string;
  title: string;
  category: string;
  originalPrice: number;
  salePrice: number;
  rating: number;
  reviewsCount: number;
  badge?: string;
  isFeatured: boolean;
  images: Array<{ url: string; type: string }>;
}

interface ProductCatalogManagerProps {
  storeId: string;
  storeSlug: string;
  products: ProductItem[];
  onOpenAddModal: () => void;
  onProductDeleted: (productId: string) => void;
  onToggleFeatured: (productId: string) => void;
}

export const ProductCatalogManager: React.FC<ProductCatalogManagerProps> = ({
  storeId,
  storeSlug,
  products,
  onOpenAddModal,
  onProductDeleted,
  onToggleFeatured,
}) => {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (productId: string, title: string) => {
    if (!window.confirm(`האם אתה בטוח שברצונך למחוק את "${title}" מהחנות?`)) {
      return;
    }

    setDeletingId(productId);
    try {
      const res = await fetch(`/api/stores/${storeId}/products/${productId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        onProductDeleted(productId);
      } else {
        alert(data.error || 'שגיאה במחיקת המוצר');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('שגיאה במחיקת המוצר');
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggle = async (productId: string) => {
    try {
      const res = await fetch(`/api/stores/${storeId}/products/${productId}/featured`, {
        method: 'PATCH',
      });
      const data = await res.json();
      if (data.success) {
        onToggleFeatured(productId);
      }
    } catch (err) {
      console.error('Toggle featured error:', err);
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
      
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
            <Package className="w-4 h-4" />
            <span>ניהול קטלוג מוצרים</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            מוצרים בחנות ({products.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            כל המוצרים הפעילים בחנות המכירה שלך. תוכל להוסיף מוצרים נוספים מאליאקספרס בכל רגע!
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="self-start sm:self-auto py-2.5 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm transition shadow-sm flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>הוסף מוצר מאליאקספרס</span>
        </button>
      </div>

      {/* Products Grid / Cards */}
      {products.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-slate-200 rounded-2xl p-8 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl">
            📦
          </div>
          <h3 className="font-bold text-slate-800 text-base">אין עדיין מוצרים בחנות</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            התחל עכשיו על ידי ייבוא המוצר הראשון שלך באמצעות קישור מאליאקספרס.
          </p>
          <button
            onClick={onOpenAddModal}
            className="py-2 px-4 rounded-xl bg-indigo-600 text-white font-bold text-xs"
          >
            ייבא מוצר ראשון +
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => {
            const imgUrl = (p.images && p.images[0]?.url) || '';
            const discountPct = Math.round(((p.originalPrice - p.salePrice) / p.originalPrice) * 100);

            return (
              <div
                key={p.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 flex flex-col justify-between hover:shadow-md transition duration-200 group"
              >
                <div>
                  <div className="relative aspect-4/3 rounded-xl overflow-hidden mb-3 bg-slate-100 border border-slate-100">
                    <img
                      src={imgUrl}
                      alt={p.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />

                    <span className="absolute top-2 right-2 text-[10px] font-bold bg-white/90 backdrop-blur-xs text-slate-800 px-2 py-0.5 rounded-full border border-slate-200">
                      {p.category}
                    </span>

                    {p.isFeatured && (
                      <span className="absolute bottom-2 right-2 flex items-center gap-1 text-[10px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full shadow-xs">
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>מומלץ בדף הבית</span>
                      </span>
                    )}

                    {discountPct > 0 && (
                      <span className="absolute top-2 left-2 text-[10px] font-black bg-red-500 text-white px-1.5 py-0.5 rounded-md">
                        -{discountPct}%
                      </span>
                    )}
                  </div>

                  <h3
                    className="font-bold text-sm text-slate-900 line-clamp-2 leading-snug mb-1"
                    title={p.title}
                  >
                    {p.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs text-amber-500 mb-2">
                    <Star className="w-3.5 h-3.5 fill-amber-500" />
                    <span className="font-bold text-slate-700">{p.rating || 4.9}</span>
                    <span className="text-slate-400">({p.reviewsCount || 120} ביקורות)</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-lg font-black text-slate-900">₪{p.salePrice}</span>
                      <span className="text-xs line-through text-slate-400">₪{p.originalPrice}</span>
                    </div>

                    <button
                      onClick={() => handleToggle(p.id)}
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full transition ${
                        p.isFeatured
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {p.isFeatured ? '★ מומלץ' : 'הפוך למומלץ'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <a
                      href={`/store/${storeSlug}?p=${p.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 py-1.5 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-[11px] font-bold text-slate-700 flex items-center justify-center gap-1 transition"
                    >
                      <span>צפה בחנות</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    <button
                      disabled={deletingId === p.id}
                      onClick={() => handleDelete(p.id, p.title)}
                      className="p-1.5 rounded-xl border border-red-100 text-red-600 hover:bg-red-50 text-xs transition cursor-pointer"
                      title="מחק מוצר מהחנות"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
