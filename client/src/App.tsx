import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { LiveStoreBar } from './components/LiveStoreBar';
import { ThemeGallery } from './components/ThemeGallery';
import { ProductCatalogManager } from './components/ProductCatalogManager';
import { ShopifyStorePreview } from './components/ShopifyStorePreview';
import { AddProductModal } from './components/AddProductModal';

// Preserved single-product components
import { StoreForm } from './components/StoreForm';
import { LiveProgress } from './components/LiveProgress';
import { StorePreview } from './components/StorePreview';
import { ProjectHistory } from './components/ProjectHistory';
import { ShoppingBag, Zap } from 'lucide-react';

interface StoreData {
  _id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  themeStyle: string;
  currency: string;
  categories: string[];
  bannerText: string;
  products: any[];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'store' | 'single'>('store');
  const [store, setStore] = useState<StoreData | null>(null);
  const [isLoadingStore, setIsLoadingStore] = useState(true);
  const [isUpdatingTheme, setIsUpdatingTheme] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [refreshKey, setRefreshKey] = useState(1);

  // Single-product pipeline state
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  // Load default store on mount
  useEffect(() => {
    fetchStore();
  }, []);

  const fetchStore = async () => {
    try {
      setIsLoadingStore(true);
      const res = await fetch('/api/stores/default');
      const data = await res.json();
      if (data.success && data.data) {
        setStore(data.data);
      }
    } catch (err) {
      console.error('Failed to load store:', err);
    } finally {
      setIsLoadingStore(false);
    }
  };

  const handleSelectTheme = async (themeId: string) => {
    if (!store) return;
    try {
      setIsUpdatingTheme(true);
      const res = await fetch(`/api/stores/${store._id}/theme`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme: themeId }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setStore(data.data);
        setRefreshKey((prev) => prev + 1);
      }
    } catch (err) {
      console.error('Failed to update theme:', err);
    } finally {
      setIsUpdatingTheme(false);
    }
  };

  const handleProductAdded = (newProduct: any) => {
    if (!store) return;
    setStore((prev) => {
      if (!prev) return prev;
      const updatedCategories = prev.categories.includes(newProduct.category)
        ? prev.categories
        : [...prev.categories, newProduct.category];
      return {
        ...prev,
        categories: updatedCategories,
        products: [newProduct, ...prev.products],
      };
    });
    setRefreshKey((prev) => prev + 1);
  };

  const handleProductDeleted = (productId: string) => {
    if (!store) return;
    setStore((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
      };
    });
    setRefreshKey((prev) => prev + 1);
  };

  const handleToggleFeatured = (productId: string) => {
    if (!store) return;
    setStore((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, isFeatured: !p.isFeatured } : p
        ),
      };
    });
    setRefreshKey((prev) => prev + 1);
  };

  // Single-product generation handler
  const handleStartGeneration = async (params: {
    productUrl: string;
    targetLanguage: string;
    designStyle: string;
  }) => {
    setIsSubmitting(true);
    setIsCompleted(false);

    try {
      const response = await fetch('/api/generate-store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await response.json();
      if (data.success && data.data?.projectId) {
        setActiveProjectId(data.data.projectId);
      } else {
        alert(data.error || 'שגיאה בשליחת הבקשה');
      }
    } catch (err) {
      console.error('Failed to submit store generation:', err);
      alert('שגיאה בתקשורת עם השרת');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] flex flex-col font-sans antialiased">
      <Header />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 space-y-8 text-right">
        
        {/* Mode Switcher Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 bg-slate-200/70 p-1 rounded-2xl">
            <button
              onClick={() => setActiveTab('store')}
              className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'store'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-indigo-600" />
              <span>חנות שופיפיי מלאה (Shopify Store)</span>
            </button>

            <button
              onClick={() => setActiveTab('single')}
              className={`py-2 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'single'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Zap className="w-4 h-4 text-amber-500" />
              <span>דף נחיתה מהיר למוצר בודד</span>
            </button>
          </div>

          <span className="text-xs text-slate-500 hidden md:inline">
            פלטפורמת איקומרס מבוססת AI לדרופשיפרים
          </span>
        </div>

        {activeTab === 'store' ? (
          /* ================= SHOPIFY STORE TAB ================= */
          <div className="space-y-8">
            
            {isLoadingStore || !store ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <h3 className="font-bold text-slate-800 text-lg">טוען את החנות שלך...</h3>
                <p className="text-xs text-slate-500">יוצר קטלוג מוצרים התחלתי ומגדיר את תשתית החנות</p>
              </div>
            ) : (
              <>
                {/* 1. Live Store Bar with Shareable Link & Device Switcher */}
                <LiveStoreBar
                  storeName={store.name}
                  storeSlug={store.slug}
                  productsCount={store.products?.length || 0}
                  categoriesCount={store.categories?.length || 0}
                  previewDevice={previewDevice}
                  onChangeDevice={setPreviewDevice}
                  onRefreshPreview={() => setRefreshKey((k) => k + 1)}
                />

                {/* 2. Refero Design Style Selector */}
                <ThemeGallery
                  currentTheme={store.themeStyle}
                  onSelectTheme={handleSelectTheme}
                  isUpdating={isUpdatingTheme}
                />

                {/* 3. Product Catalog Manager */}
                <ProductCatalogManager
                  storeId={store._id}
                  storeSlug={store.slug}
                  products={store.products || []}
                  onOpenAddModal={() => setIsAddModalOpen(true)}
                  onProductDeleted={handleProductDeleted}
                  onToggleFeatured={handleToggleFeatured}
                />

                {/* 4. Interactive Live Store Preview */}
                <ShopifyStorePreview
                  storeSlug={store.slug}
                  device={previewDevice}
                  refreshKey={refreshKey}
                  onRefresh={() => setRefreshKey((k) => k + 1)}
                />

                {/* Add Product by AliExpress URL Modal */}
                <AddProductModal
                  isOpen={isAddModalOpen}
                  onClose={() => setIsAddModalOpen(false)}
                  storeId={store._id}
                  categories={store.categories || []}
                  onProductAdded={handleProductAdded}
                />
              </>
            )}

          </div>
        ) : (
          /* ================= SINGLE PRODUCT TAB (PRESERVED) ================= */
          <div className="space-y-10">
            <StoreForm onSubmit={handleStartGeneration} isLoading={isSubmitting} />

            {activeProjectId && (
              <LiveProgress
                projectId={activeProjectId}
                onCompleted={() => setIsCompleted(true)}
              />
            )}

            {activeProjectId && isCompleted && (
              <StorePreview projectId={activeProjectId} />
            )}

            <ProjectHistory
              onSelectProject={(id) => {
                setActiveProjectId(id);
                setIsCompleted(true);
              }}
              currentProjectId={activeProjectId}
            />
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-[#d6d6d6] bg-[#f5f5f7] py-8 text-center text-[12px] text-[#707070] leading-[1.33]">
        <div className="max-w-[980px] mx-auto px-4 space-y-2">
          <p>Dropship AI Studio © 2026. כל הזכויות שמורות. פלטפורמת איקומרס מלאה לחנויות דרופשיפינג רב-מוצריות.</p>
          <p className="text-[#858585]">
            מופעל על גבי Event-Driven Microservices עם Kafka, MongoDB, React 19 וסגנונות Refero Design.
          </p>
        </div>
      </footer>
    </div>
  );
}
