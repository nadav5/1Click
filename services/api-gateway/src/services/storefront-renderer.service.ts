import { IStore, IStoreProduct, ThemeStyle } from '../models/store.model';

export class StorefrontRendererService {
  public renderStore(store: IStore, activeProductId?: string): string {
    const theme = store.themeStyle || ThemeStyle.LUXURY_EDITORIAL;
    const currencySymbol = store.currency === 'USD' ? '$' : '₪';

    // Generate theme-specific CSS variables and styles
    const themeStyles = this.getThemeStyles(theme);

    // Active product if specified
    const selectedProduct = activeProductId
      ? store.products.find((p) => p.id === activeProductId) || null
      : null;

    const productsJson = JSON.stringify(store.products);
    const storeJson = JSON.stringify({
      id: store._id,
      name: store.name,
      slug: store.slug,
      themeStyle: store.themeStyle,
      currency: store.currency,
      currencySymbol,
      freeShippingThreshold: store.settings?.freeShippingThreshold || 199,
      supportEmail: store.settings?.supportEmail,
      supportPhone: store.settings?.supportPhone,
      whatsappNumber: store.settings?.whatsappNumber,
    });

    return `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${store.name} — ${store.tagline}</title>
  <meta name="description" content="${store.description}">
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Assistant:wght@300;400;500;600;700;800&family=Heebo:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  
  <style>
    ${themeStyles.css}

    * { box-sizing: border-box; }
    body {
      font-family: ${themeStyles.fontBody};
      background: var(--bg-body);
      color: var(--text-main);
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }

    h1, h2, h3, .heading-serif {
      font-family: ${themeStyles.fontHeading};
    }

    /* Scrollbar styling */
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: var(--bg-surface); }
    ::-webkit-scrollbar-thumb { background: var(--border-color); border-radius: 4px; }

    /* Custom Transitions */
    .theme-card {
      background: var(--bg-card);
      border: var(--card-border);
      border-radius: var(--card-radius);
      box-shadow: var(--card-shadow);
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .theme-card:hover {
      box-shadow: var(--card-hover-shadow);
      transform: var(--card-hover-transform);
    }

    .theme-btn-primary {
      background: var(--btn-primary-bg);
      color: var(--btn-primary-text);
      border: var(--btn-primary-border);
      border-radius: var(--btn-radius);
      box-shadow: var(--btn-shadow);
      font-weight: 600;
      transition: all 0.2s ease;
    }
    .theme-btn-primary:hover {
      background: var(--btn-primary-hover-bg);
      color: var(--btn-primary-hover-text);
      box-shadow: var(--btn-hover-shadow);
      transform: var(--btn-hover-transform);
    }

    .theme-badge {
      background: var(--badge-bg);
      color: var(--badge-text);
      border: var(--badge-border);
      border-radius: var(--badge-radius);
      font-weight: 700;
      font-size: 11px;
      letter-spacing: 0.02em;
    }

    /* Modal & Drawer Animations */
    .drawer-backdrop {
      background: rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(4px);
      transition: opacity 0.3s ease;
    }
    .cart-drawer {
      transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes pulseGlow {
      0%, 100% { opacity: 0.8; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.03); }
    }
    .pulse-glow {
      animation: pulseGlow 3s ease-in-out infinite;
    }
  </style>
</head>
<body class="selection:bg-amber-500 selection:text-white pb-16">

  <!-- ================= TOP ANNOUNCEMENT BAR ================= -->
  <div class="theme-announcement text-xs py-2.5 px-4 text-center border-b font-medium flex items-center justify-center gap-3">
    <span class="inline-flex items-center gap-1.5">
      <span class="text-sm">⚡</span>
      <span>${store.bannerText || 'משלוח מהיר חינם על כל ההזמנות מעל ₪199 | 30 ימי ניסיון והחזר כספי מלא'}</span>
    </span>
    <span class="opacity-40">|</span>
    <span class="font-bold flex items-center gap-1">
      <span>המבצע מסתיים בעוד:</span>
      <span id="header-countdown" class="tracking-wider bg-black/10 px-2 py-0.5 rounded font-mono">03:42:18</span>
    </span>
  </div>

  <!-- ================= STICKY STORE NAVBAR ================= -->
  <header class="sticky top-0 z-40 backdrop-blur-xl border-b transition-all duration-200" id="main-header" style="background: var(--nav-bg); border-color: var(--border-color);">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
      
      <!-- Brand Logo / Name -->
      <a href="javascript:void(0)" onclick="resetView()" class="flex items-center gap-2.5 group">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xl shadow-md transition-transform group-hover:scale-105" style="background: var(--accent-gradient); color: var(--accent-contrast);">
          ✦
        </div>
        <div>
          <span class="text-xl sm:text-2xl font-bold tracking-tight block leading-tight" style="color: var(--text-main);">${store.name}</span>
          <span class="text-[11px] block font-medium opacity-60 leading-none" style="color: var(--text-muted);">${store.tagline}</span>
        </div>
      </a>

      <!-- Quick Search Bar (Live Instant Filter) -->
      <div class="hidden md:flex flex-1 max-w-md mx-6">
        <div class="relative w-full">
          <input 
            type="text" 
            id="searchInput" 
            placeholder="חיפוש מהיר בקטלוג המוצרים..." 
            oninput="handleSearch(this.value)"
            class="w-full py-2 px-4 pr-10 text-sm rounded-full outline-none transition focus:ring-2"
            style="background: var(--input-bg); border: 1px solid var(--border-color); color: var(--text-main);"
          />
          <span class="absolute right-3 top-2.5 text-sm opacity-50">🔍</span>
          <button id="clearSearchBtn" onclick="clearSearch()" class="hidden absolute left-3 top-2.5 text-xs opacity-50 hover:opacity-100">✕</button>
        </div>
      </div>

      <!-- Action Buttons (Wishlist, Track Order, Cart) -->
      <div class="flex items-center gap-3">
        <!-- Live Currency Badge -->
        <span class="hidden sm:inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold border" style="background: var(--bg-surface); border-color: var(--border-color); color: var(--text-muted);">
          <span>ישראל (ILS ₪)</span>
        </span>

        <!-- Cart Button -->
        <button 
          onclick="toggleCart(true)" 
          class="theme-btn-primary relative py-2.5 px-4 flex items-center gap-2 text-sm cursor-pointer"
        >
          <span class="text-base">🛒</span>
          <span class="font-bold hidden sm:inline">סל קניות</span>
          <span 
            id="cartBadge" 
            class="w-5 h-5 rounded-full text-xs font-black flex items-center justify-center"
            style="background: var(--cart-badge-bg); color: var(--cart-badge-text);"
          >0</span>
        </button>
      </div>

    </div>

    <!-- Mobile Search Row -->
    <div class="md:hidden px-4 pb-3">
      <div class="relative w-full">
        <input 
          type="text" 
          id="mobileSearchInput" 
          placeholder="חיפוש בקטלוג המוצרים..." 
          oninput="handleSearch(this.value)"
          class="w-full py-2 px-4 pr-10 text-sm rounded-full outline-none transition"
          style="background: var(--input-bg); border: 1px solid var(--border-color); color: var(--text-main);"
        />
        <span class="absolute right-3 top-2.5 text-sm opacity-50">🔍</span>
      </div>
    </div>
  </header>

  <!-- ================= HERO SHOWCASE SECTION ================= -->
  <section class="relative overflow-hidden py-14 sm:py-20 border-b" style="background: var(--hero-bg); border-color: var(--border-color);">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <!-- Text & Value Prop -->
        <div class="lg:col-span-7 space-y-6 text-right">
          
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border" style="background: var(--pill-bg); border-color: var(--border-color); color: var(--accent-color);">
            <span>✨</span>
            <span>קולקציית 2026 הבלעדית — הנחות השקה עד 50%</span>
          </div>

          <h1 class="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15]" style="color: var(--text-main);">
            עיצוב מוקפד.<br/>
            <span style="background: var(--accent-gradient); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">איכות ללא פשרות.</span>
          </h1>

          <p class="text-base sm:text-lg max-w-xl font-normal leading-relaxed opacity-85" style="color: var(--text-muted);">
            ${store.description || 'פריטי פרימיום נבחרים בקפידה לחיים חכמים, נוחים ומעוצבים. משלוחים מהירים עד פתח הבית ואחריות מלאה ל-30 יום.'}
          </p>

          <!-- Quick Perks -->
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            <div class="flex items-center gap-2 text-xs font-medium" style="color: var(--text-main);">
              <span class="w-6 h-6 rounded-full flex items-center justify-center text-sm" style="background: var(--bg-surface); border: 1px solid var(--border-color);">🚚</span>
              <span>משלוח חינם מעל ₪199</span>
            </div>
            <div class="flex items-center gap-2 text-xs font-medium" style="color: var(--text-main);">
              <span class="w-6 h-6 rounded-full flex items-center justify-center text-sm" style="background: var(--bg-surface); border: 1px solid var(--border-color);">🛡️</span>
              <span>אחריות כספית 30 יום</span>
            </div>
            <div class="flex items-center gap-2 text-xs font-medium" style="color: var(--text-main);">
              <span class="w-6 h-6 rounded-full flex items-center justify-center text-sm" style="background: var(--bg-surface); border: 1px solid var(--border-color);">🔒</span>
              <span>קנייה מאובטחת SSL</span>
            </div>
          </div>

          <!-- Hero Action Buttons -->
          <div class="flex flex-wrap items-center gap-4 pt-4">
            <a href="#catalog" class="theme-btn-primary py-3.5 px-8 text-base">
              גלה את כל המוצרים ‹
            </a>
            <button onclick="scrollToFeatured()" class="py-3.5 px-6 rounded-full text-sm font-semibold border transition" style="background: var(--bg-surface); border-color: var(--border-color); color: var(--text-main);">
              מוצרים מומלצים 🔥
            </button>
          </div>

        </div>

        <!-- Hero Featured Spotlight Visual -->
        <div class="lg:col-span-5 relative">
          <div class="relative mx-auto max-w-sm sm:max-w-md">
            <!-- Background Ambient Glow -->
            <div class="absolute -inset-4 rounded-3xl opacity-40 blur-2xl pulse-glow" style="background: var(--accent-color);"></div>

            <!-- Spotlight Card -->
            <div class="theme-card relative p-4 overflow-hidden border">
              <div class="relative aspect-square rounded-2xl overflow-hidden mb-4 bg-slate-100">
                <img 
                  id="heroSpotlightImg"
                  src="${store.products[0]?.images[0]?.url || 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80'}" 
                  alt="${store.products[0]?.title || store.name}"
                  class="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <span class="absolute top-3 right-3 theme-badge px-3 py-1">הנמכר ביותר 🔥</span>
                <span class="absolute bottom-3 left-3 bg-black/75 backdrop-blur-md text-white text-xs font-bold px-2.5 py-1 rounded-full">
                  חסוך ${(store.products[0] ? Math.round(((store.products[0].originalPrice - store.products[0].salePrice) / store.products[0].originalPrice) * 100) : 40)}%
                </span>
              </div>

              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold uppercase tracking-wider opacity-60" style="color: var(--accent-color);">
                    ${store.products[0]?.category || 'מוצר מוביל'}
                  </span>
                  <div class="flex items-center text-amber-500 text-xs gap-1">
                    <span>★★★★★</span>
                    <span class="opacity-70">(${store.products[0]?.reviewsCount || 342})</span>
                  </div>
                </div>

                <h3 class="text-lg font-bold line-clamp-1" style="color: var(--text-main);">
                  ${store.products[0]?.title || 'מוצר מוביל בחנות'}
                </h3>

                <div class="flex items-center justify-between pt-2">
                  <div class="flex items-baseline gap-2">
                    <span class="text-2xl font-black" style="color: var(--accent-color);">${currencySymbol}${store.products[0]?.salePrice || 149}</span>
                    <span class="text-sm line-through opacity-50" style="color: var(--text-muted);">${currencySymbol}${store.products[0]?.originalPrice || 249}</span>
                  </div>
                  <button 
                    onclick="openProductDetail('${store.products[0]?.id || ''}')"
                    class="theme-btn-primary py-2 px-4 text-xs font-bold cursor-pointer"
                  >
                    צפה במוצר
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  </section>

  <!-- ================= CATEGORY FILTER CAROUSEL ================= -->
  <section class="sticky top-18 z-30 py-3.5 border-b backdrop-blur-md transition-all" id="catalog" style="background: var(--nav-bg); border-color: var(--border-color);">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1 text-sm font-semibold">
        <span class="text-xs opacity-60 ml-2 hidden sm:inline whitespace-nowrap">סנן לפי קטגוריה:</span>
        
        <button 
          onclick="filterCategory('all')" 
          id="cat-tab-all"
          class="cat-pill active px-4 py-2 rounded-full whitespace-nowrap transition cursor-pointer text-xs sm:text-sm font-bold border"
          style="background: var(--accent-color); color: var(--accent-contrast); border-color: var(--accent-color);"
        >
          הכל (${store.products.length})
        </button>

        ${store.categories
          .map(
            (cat) => `
          <button 
            onclick="filterCategory('${cat}')" 
            id="cat-tab-${cat.replace(/\s+/g, '-')}"
            class="cat-pill px-4 py-2 rounded-full whitespace-nowrap transition cursor-pointer text-xs sm:text-sm font-medium border"
            style="background: var(--bg-surface); border-color: var(--border-color); color: var(--text-main);"
          >
            ${cat}
          </button>
        `
          )
          .join('')}
      </div>
    </div>
  </section>

  <!-- ================= PRODUCT CATALOG GRID ================= -->
  <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    
    <div class="flex items-center justify-between mb-8">
      <div>
        <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight" style="color: var(--text-main);">
          הקולקציה שלנו
        </h2>
        <p class="text-sm opacity-60 mt-1" id="productCountLabel" style="color: var(--text-muted);">
          מציג ${store.products.length} מוצרים
        </p>
      </div>

      <!-- Sorting Selector -->
      <div class="flex items-center gap-2">
        <span class="text-xs opacity-60 hidden sm:inline">מיון לפי:</span>
        <select 
          onchange="sortProducts(this.value)"
          class="text-xs sm:text-sm py-2 px-3 rounded-xl border outline-none cursor-pointer"
          style="background: var(--bg-surface); border-color: var(--border-color); color: var(--text-main);"
        >
          <option value="featured">מומלצים תחילה</option>
          <option value="price-asc">מחיר: מהנמוך לגבוה</option>
          <option value="price-desc">מחיר: מהגבוה לנמוך</option>
          <option value="rating">דירוג לקוחות</option>
        </select>
      </div>
    </div>

    <!-- The Product Cards Grid -->
    <div id="productGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
      <!-- Populated via client JS for instant reactivity -->
    </div>

    <!-- Empty State Message (hidden by default) -->
    <div id="emptyCatalogState" class="hidden text-center py-20 theme-card p-8 max-w-md mx-auto">
      <div class="text-5xl mb-4">🔍</div>
      <h3 class="text-lg font-bold mb-2">לא נמצאו מוצרים בקטגוריה זו</h3>
      <p class="text-sm opacity-60 mb-6">נסה לבחור קטגוריה אחרת או לנקות את מונח החיפוש.</p>
      <button onclick="filterCategory('all'); clearSearch();" class="theme-btn-primary py-2.5 px-6 text-sm">
        הצג את כל המוצרים
      </button>
    </div>

  </main>

  <!-- ================= TRUST PILLARS / VALUE PROP BANNER ================= -->
  <section class="border-y py-12" style="background: var(--bg-surface); border-color: var(--border-color);">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div class="flex items-start gap-4 p-4 rounded-2xl border" style="background: var(--bg-card); border-color: var(--border-color);">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0" style="background: var(--pill-bg);">
            🚀
          </div>
          <div>
            <h4 class="font-bold text-sm" style="color: var(--text-main);">משלוח מהיר עד הבית</h4>
            <p class="text-xs opacity-70 mt-1" style="color: var(--text-muted);">משלוח מבוטח חינם על כל הזמנה מעל ₪${store.settings?.freeShippingThreshold || 199}.</p>
          </div>
        </div>

        <div class="flex items-start gap-4 p-4 rounded-2xl border" style="background: var(--bg-card); border-color: var(--border-color);">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0" style="background: var(--pill-bg);">
            🛡️
          </div>
          <div>
            <h4 class="font-bold text-sm" style="color: var(--text-main);">30 ימי ניסיון והחזר כספי</h4>
            <p class="text-xs opacity-70 mt-1" style="color: var(--text-muted);">לא אהבת? החזר בקלות וקבל החזר כספי מלא ללא שאלות.</p>
          </div>
        </div>

        <div class="flex items-start gap-4 p-4 rounded-2xl border" style="background: var(--bg-card); border-color: var(--border-color);">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0" style="background: var(--pill-bg);">
            🔒
          </div>
          <div>
            <h4 class="font-bold text-sm" style="color: var(--text-main);">רכישה מאובטחת 256-bit</h4>
            <p class="text-xs opacity-70 mt-1" style="color: var(--text-muted);">תשלום מאובטח בתקן PCI-DSS המחמיר ביותר באשראי, Bit או Apple Pay.</p>
          </div>
        </div>

        <div class="flex items-start gap-4 p-4 rounded-2xl border" style="background: var(--bg-card); border-color: var(--border-color);">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0" style="background: var(--pill-bg);">
            💬
          </div>
          <div>
            <h4 class="font-bold text-sm" style="color: var(--text-main);">שירות לקוחות אישי</h4>
            <p class="text-xs opacity-70 mt-1" style="color: var(--text-muted);">זמינים עבורך בוואטסאפ ובמייל לכל שאלה לפני ואחרי הרכישה.</p>
          </div>
        </div>

      </div>
    </div>
  </section>

  <!-- ================= CUSTOMER REVIEWS WALL ================= -->
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <div class="text-center max-w-2xl mx-auto mb-12">
      <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-3 border" style="background: var(--pill-bg); border-color: var(--border-color); color: var(--accent-color);">
        <span>⭐⭐⭐⭐⭐</span>
        <span>דירוג ממוצע 4.9 מתוך 1,280+ רוכשים</span>
      </div>
      <h2 class="text-2xl sm:text-3xl font-extrabold" style="color: var(--text-main);">
        מה הלקוחות שלנו אומרים?
      </h2>
      <p class="text-sm opacity-60 mt-2" style="color: var(--text-muted);">
        ביקורות אותנטיות מרוכשים מאומתים שכבר נהנים ממוצרי הפרימיום שלנו.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      
      <div class="theme-card p-6 flex flex-col justify-between">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-amber-500 text-sm">★★★★★</span>
            <span class="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">רוכש מאומת ✓</span>
          </div>
          <p class="text-sm leading-relaxed" style="color: var(--text-main);">
            "האיכות עלתה על כל הציפיות שלי! המשלוח הגיע תוך מספר ימים ספורים באריזה מהודרת ויוקרתית. מוצר מדהים שמשדרג את היומיום."
          </p>
        </div>
        <div class="pt-4 mt-4 border-t flex items-center gap-3" style="border-color: var(--border-color);">
          <div class="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs">דנ</div>
          <div>
            <h5 class="text-xs font-bold" style="color: var(--text-main);">דניאל נ.</h5>
            <span class="text-[10px] opacity-60">תל אביב</span>
          </div>
        </div>
      </div>

      <div class="theme-card p-6 flex flex-col justify-between">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-amber-500 text-sm">★★★★★</span>
            <span class="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">רוכש מאומת ✓</span>
          </div>
          <p class="text-sm leading-relaxed" style="color: var(--text-main);">
            "שירות לקוחות יוצא מן הכלל! עזרו לי בוואטסאפ לבחור את הצבע הנכון והמענה היה מיידי ואדיב. ממליצה בחום!"
          </p>
        </div>
        <div class="pt-4 mt-4 border-t flex items-center gap-3" style="border-color: var(--border-color);">
          <div class="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs">שמ</div>
          <div>
            <h5 class="text-xs font-bold" style="color: var(--text-main);">שירן מ.</h5>
            <span class="text-[10px] opacity-60">חיפה</span>
          </div>
        </div>
      </div>

      <div class="theme-card p-6 flex flex-col justify-between">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-amber-500 text-sm">★★★★★</span>
            <span class="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">רוכש מאומת ✓</span>
          </div>
          <p class="text-sm leading-relaxed" style="color: var(--text-main);">
            "עשיתי הזמנה של 2 פריטים כדי לקבל משלוח חינם, ושניהם ברמת גימור מדהימה. נראה בדיוק כמו בתמונות אם לא יותר טוב."
          </p>
        </div>
        <div class="pt-4 mt-4 border-t flex items-center gap-3" style="border-color: var(--border-color);">
          <div class="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs">אג</div>
          <div>
            <h5 class="text-xs font-bold" style="color: var(--text-main);">אורן ג.</h5>
            <span class="text-[10px] opacity-60">ירושלים</span>
          </div>
        </div>
      </div>

    </div>
  </section>

  <!-- ================= SHOPIFY-STYLE FOOTER ================= -->
  <footer class="border-t pt-14 pb-12" style="background: var(--bg-surface); border-color: var(--border-color);">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <span class="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-sm" style="background: var(--accent-gradient); color: var(--accent-contrast);">✦</span>
            <span class="font-extrabold text-lg" style="color: var(--text-main);">${store.name}</span>
          </div>
          <p class="text-xs opacity-70 leading-relaxed" style="color: var(--text-muted);">
            ${store.tagline}. כל המוצרים נבדקים ידנית להבטחת תקני האיכות הגבוהים ביותר לפני המשלוח ללקוח.
          </p>
        </div>

        <div>
          <h5 class="font-bold text-sm mb-3" style="color: var(--text-main);">קטגוריות מובילות</h5>
          <ul class="space-y-2 text-xs opacity-70" style="color: var(--text-muted);">
            ${store.categories.map((cat) => `<li><a href="#catalog" onclick="filterCategory('${cat}')" class="hover:underline">${cat}</a></li>`).join('')}
          </ul>
        </div>

        <div>
          <h5 class="font-bold text-sm mb-3" style="color: var(--text-main);">שירות ומידע</h5>
          <ul class="space-y-2 text-xs opacity-70" style="color: var(--text-muted);">
            <li><a href="javascript:void(0)" class="hover:underline">מדיניות משלוחים ואספקה</a></li>
            <li><a href="javascript:void(0)" class="hover:underline">החזרות וביטולים (30 יום)</a></li>
            <li><a href="javascript:void(0)" class="hover:underline">שאלות נפוצות (FAQ)</a></li>
            <li><a href="javascript:void(0)" class="hover:underline">תנאי שימוש ותקנון</a></li>
          </ul>
        </div>

        <div>
          <h5 class="font-bold text-sm mb-3" style="color: var(--text-main);">שירות לקוחות מהיר</h5>
          <p class="text-xs opacity-70 mb-3" style="color: var(--text-muted);">זמינים בימים א׳-ה׳ בין 09:00 ל-18:00</p>
          <div class="space-y-2 text-xs font-semibold" style="color: var(--text-main);">
            <div class="flex items-center gap-2">
              <span>📧</span>
              <span>${store.settings?.supportEmail || 'support@store.com'}</span>
            </div>
            <div class="flex items-center gap-2">
              <span>📱</span>
              <span>${store.settings?.supportPhone || '050-1234567'}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Payment Icons & Copyright -->
      <div class="pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs opacity-60" style="border-color: var(--border-color); color: var(--text-muted);">
        <p>© 2026 ${store.name}. כל הזכויות שמורות. נבנה על גבי פלטפורמת Dropship Studio.</p>
        
        <div class="flex items-center gap-3 text-lg">
          <span title="Visa">💳 Visa</span>
          <span title="Mastercard">💳 Mastercard</span>
          <span title="Bit">⚡ Bit</span>
          <span title="Apple Pay"> Pay</span>
          <span title="SSL">🔒 256-bit SSL</span>
        </div>
      </div>

    </div>
  </footer>

  <!-- ================= SLIDE-OVER CART DRAWER ================= -->
  <div id="cartDrawerBackdrop" onclick="toggleCart(false)" class="drawer-backdrop fixed inset-0 z-50 opacity-0 pointer-events-none transition-opacity duration-300"></div>
  
  <aside id="cartDrawer" class="cart-drawer fixed top-0 bottom-0 left-0 w-full sm:w-[420px] z-50 transform -translate-x-full flex flex-col border-r shadow-2xl" style="background: var(--bg-card); border-color: var(--border-color); color: var(--text-main);">
    
    <!-- Drawer Header -->
    <div class="p-4 sm:p-5 border-b flex items-center justify-between" style="border-color: var(--border-color);">
      <div class="flex items-center gap-2">
        <span class="text-xl">🛒</span>
        <h3 class="font-extrabold text-base">עגלת הקניות שלך</h3>
        <span id="drawerItemCount" class="text-xs px-2 py-0.5 rounded-full font-bold" style="background: var(--pill-bg); color: var(--accent-color);">0 פריטים</span>
      </div>
      <button onclick="toggleCart(false)" class="p-1.5 rounded-full hover:bg-black/5 text-lg font-bold">✕</button>
    </div>

    <!-- Free Shipping Progress Bar -->
    <div class="p-4 border-b text-xs space-y-2" style="background: var(--bg-surface); border-color: var(--border-color);">
      <div class="flex items-center justify-between font-semibold">
        <span id="shippingGoalText">משלוח חינם מעל ₪${store.settings?.freeShippingThreshold || 199}</span>
        <span id="shippingRemainingText" class="font-bold text-amber-600">הוסף פריטים לחיסכון</span>
      </div>
      <div class="w-full h-2 rounded-full overflow-hidden bg-slate-200">
        <div id="shippingProgressBar" class="h-full rounded-full transition-all duration-500 bg-emerald-500" style="width: 0%;"></div>
      </div>
    </div>

    <!-- Cart Item List -->
    <div id="cartItemList" class="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
      <!-- Injected via JavaScript -->
    </div>

    <!-- Cart Footer & Checkout CTA -->
    <div class="p-4 sm:p-5 border-t space-y-3" style="background: var(--bg-surface); border-color: var(--border-color);">
      <div class="flex items-center justify-between text-sm">
        <span class="opacity-70">סכום ביניים:</span>
        <span id="cartSubtotal" class="font-black text-xl" style="color: var(--accent-color);">${currencySymbol}0</span>
      </div>
      <p class="text-[11px] opacity-60">מיסים מחושבים בצ'קאאוט. משלוח חינם יחול אוטומטית בהתאם לסל.</p>

      <button 
        id="checkoutBtn"
        onclick="openCheckoutModal()" 
        class="theme-btn-primary w-full py-3.5 px-4 text-center font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        <span>מעבר לתשלום מאובטח</span>
        <span>🔒</span>
      </button>

      <div class="flex items-center justify-center gap-4 text-[10px] opacity-60 pt-1">
        <span>🛡️ אחריות 30 יום</span>
        <span>•</span>
        <span>🔒 תשלום מוצפן 100%</span>
      </div>
    </div>

  </aside>

  <!-- ================= PRODUCT DETAIL MODAL ================= -->
  <div id="productDetailModalBackdrop" onclick="closeProductDetail()" class="drawer-backdrop fixed inset-0 z-50 opacity-0 pointer-events-none transition-opacity duration-300"></div>

  <div id="productDetailModal" class="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[900px] sm:max-h-[90vh] z-50 opacity-0 pointer-events-none transition-all duration-300 flex flex-col rounded-3xl border shadow-2xl overflow-hidden" style="background: var(--bg-card); border-color: var(--border-color); color: var(--text-main);">
    
    <div class="relative p-3 sm:p-4 border-b flex items-center justify-between" style="border-color: var(--border-color);">
      <span class="text-xs font-bold uppercase tracking-wider opacity-60" id="modalCategory">קטגוריה</span>
      <button onclick="closeProductDetail()" class="w-8 h-8 rounded-full flex items-center justify-center font-bold hover:bg-black/5 text-base">✕</button>
    </div>

    <div class="flex-1 overflow-y-auto p-4 sm:p-8" id="modalProductContent">
      <!-- Injected dynamically via openProductDetail() -->
    </div>

  </div>

  <!-- ================= 3-STEP CHECKOUT MODAL ================= -->
  <div id="checkoutModalBackdrop" onclick="closeCheckoutModal()" class="drawer-backdrop fixed inset-0 z-50 opacity-0 pointer-events-none transition-opacity duration-300"></div>

  <div id="checkoutModal" class="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[650px] sm:max-h-[90vh] z-50 opacity-0 pointer-events-none transition-all duration-300 flex flex-col rounded-3xl border shadow-2xl overflow-hidden" style="background: var(--bg-card); border-color: var(--border-color); color: var(--text-main);">
    
    <div class="p-4 sm:p-5 border-b flex items-center justify-between" style="border-color: var(--border-color);">
      <div class="flex items-center gap-2">
        <span class="text-xl">🔒</span>
        <h3 class="font-extrabold text-base">תשלום מאובטח</h3>
        <span class="text-[11px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">256-bit SSL</span>
      </div>
      <button onclick="closeCheckoutModal()" class="w-8 h-8 rounded-full flex items-center justify-center font-bold hover:bg-black/5">✕</button>
    </div>

    <div class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6" id="checkoutModalBody">
      
      <!-- Stepper Indicator -->
      <div class="flex items-center justify-between text-xs font-bold pb-2 border-b" style="border-color: var(--border-color);">
        <div class="flex items-center gap-1.5 text-emerald-600">
          <span class="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-[10px]">1</span>
          <span>פרטי משלוח</span>
        </div>
        <span class="opacity-30">───</span>
        <div class="flex items-center gap-1.5 opacity-60" id="step2Indicator">
          <span class="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[10px]">2</span>
          <span>אמצעי תשלום</span>
        </div>
        <span class="opacity-30">───</span>
        <div class="flex items-center gap-1.5 opacity-60" id="step3Indicator">
          <span class="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[10px]">3</span>
          <span>אישור הזמנה</span>
        </div>
      </div>

      <!-- Checkout Form -->
      <form id="checkoutForm" onsubmit="handleCheckoutSubmit(event)" class="space-y-4">
        
        <div class="space-y-3">
          <h4 class="text-xs font-bold uppercase tracking-wider opacity-70">כתובת למשלוח</h4>
          
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required type="text" id="custName" placeholder="שם מלא *" class="p-3 text-sm rounded-xl border outline-none" style="background: var(--input-bg); border-color: var(--border-color); color: var(--text-main);" />
            <input required type="tel" id="custPhone" placeholder="טלפון נייד לעדכוני שליח *" class="p-3 text-sm rounded-xl border outline-none" style="background: var(--input-bg); border-color: var(--border-color); color: var(--text-main);" />
          </div>

          <input required type="email" id="custEmail" placeholder="כתובת אימייל לקבלת חשבונית *" class="w-full p-3 text-sm rounded-xl border outline-none" style="background: var(--input-bg); border-color: var(--border-color); color: var(--text-main);" />

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input required type="text" id="custCity" placeholder="עיר *" class="sm:col-span-1 p-3 text-sm rounded-xl border outline-none" style="background: var(--input-bg); border-color: var(--border-color); color: var(--text-main);" />
            <input required type="text" id="custAddress" placeholder="רחוב ומספר בית *" class="sm:col-span-2 p-3 text-sm rounded-xl border outline-none" style="background: var(--input-bg); border-color: var(--border-color); color: var(--text-main);" />
          </div>
        </div>

        <div class="space-y-3 pt-2">
          <h4 class="text-xs font-bold uppercase tracking-wider opacity-70">אמצעי תשלום</h4>
          
          <div class="grid grid-cols-3 gap-2">
            <label class="p-3 rounded-xl border flex flex-col items-center justify-center gap-1 cursor-pointer transition text-xs font-bold" style="background: var(--bg-surface); border-color: var(--accent-color);">
              <input type="radio" name="payMethod" value="card" checked class="hidden" />
              <span>💳 אשראי</span>
            </label>
            <label class="p-3 rounded-xl border flex flex-col items-center justify-center gap-1 cursor-pointer transition text-xs font-bold opacity-75" style="background: var(--bg-surface); border-color: var(--border-color);">
              <input type="radio" name="payMethod" value="bit" class="hidden" />
              <span>⚡ Bit</span>
            </label>
            <label class="p-3 rounded-xl border flex flex-col items-center justify-center gap-1 cursor-pointer transition text-xs font-bold opacity-75" style="background: var(--bg-surface); border-color: var(--border-color);">
              <input type="radio" name="payMethod" value="apple" class="hidden" />
              <span> Apple Pay</span>
            </label>
          </div>

          <div class="p-3.5 rounded-xl border space-y-3" style="background: var(--bg-surface); border-color: var(--border-color);">
            <input type="text" placeholder="מספר כרטיס אשראי: 4580 •••• •••• ••••" class="w-full p-2.5 text-xs rounded-lg border outline-none font-mono" style="background: var(--input-bg); border-color: var(--border-color); color: var(--text-main);" value="4580 1234 5678 9012" />
            <div class="grid grid-cols-2 gap-2">
              <input type="text" placeholder="תוקף: MM/YY" class="p-2.5 text-xs rounded-lg border outline-none font-mono" style="background: var(--input-bg); border-color: var(--border-color); color: var(--text-main);" value="12/28" />
              <input type="password" placeholder="CVV: •••" class="p-2.5 text-xs rounded-lg border outline-none font-mono" style="background: var(--input-bg); border-color: var(--border-color); color: var(--text-main);" value="789" />
            </div>
          </div>
        </div>

        <!-- Order Summary line -->
        <div class="p-3 rounded-xl border flex items-center justify-between text-xs" style="background: var(--bg-surface); border-color: var(--border-color);">
          <span class="font-bold">סך לתשלום (כולל מע״מ ומשלוח):</span>
          <span id="checkoutTotalAmount" class="font-black text-base" style="color: var(--accent-color);">${currencySymbol}0</span>
        </div>

        <button 
          type="submit" 
          id="confirmPaymentBtn"
          class="theme-btn-primary w-full py-4 px-4 text-center font-black text-base flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>בצע הזמנה כעת</span>
          <span>✓</span>
        </button>

      </form>

    </div>

  </div>

  <!-- Toast Notification -->
  <div id="toast" class="fixed bottom-6 right-6 z-50 transform translate-y-20 opacity-0 transition-all duration-300 py-3 px-5 rounded-2xl shadow-xl flex items-center gap-2 text-sm font-bold text-white bg-slate-900 border border-slate-700">
    <span id="toastIcon">🛒</span>
    <span id="toastText">נוסף לסל בהצלחה!</span>
  </div>

  <!-- ================= CLIENT REACTIVE LOGIC ================= -->
  <script>
    const STORE = ${storeJson};
    const ALL_PRODUCTS = ${productsJson};
    let currentFilter = 'all';
    let searchQuery = '';
    let cart = [];

    // Initialize Storefront
    document.addEventListener('DOMContentLoaded', () => {
      renderProducts();
      initCountdown();
      
      // Auto-open product detail if URL has query ?p=ID
      const urlParams = new URLSearchParams(window.location.search);
      const prodId = urlParams.get('p') || '${activeProductId || ''}';
      if (prodId) {
        openProductDetail(prodId);
      }
    });

    // Countdown Timer (Simulated Urgency)
    function initCountdown() {
      let seconds = 3 * 3600 + 42 * 60 + 18;
      const el = document.getElementById('header-countdown');
      if (!el) return;

      setInterval(() => {
        if (seconds <= 0) seconds = 4 * 3600;
        seconds--;
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        el.innerText = h + ':' + m + ':' + s;
      }, 1000);
    }

    // Filter Products by Category
    function filterCategory(cat) {
      currentFilter = cat;
      document.querySelectorAll('.cat-pill').forEach(btn => {
        btn.classList.remove('active');
        btn.style.background = 'var(--bg-surface)';
        btn.style.color = 'var(--text-main)';
        btn.style.borderColor = 'var(--border-color)';
      });

      const activeBtn = document.getElementById('cat-tab-' + (cat === 'all' ? 'all' : cat.replace(/\\s+/g, '-')));
      if (activeBtn) {
        activeBtn.classList.add('active');
        activeBtn.style.background = 'var(--accent-color)';
        activeBtn.style.color = 'var(--accent-contrast)';
        activeBtn.style.borderColor = 'var(--accent-color)';
      }

      renderProducts();
    }

    // Search Products
    function handleSearch(val) {
      searchQuery = val.trim().toLowerCase();
      const clearBtn = document.getElementById('clearSearchBtn');
      if (clearBtn) clearBtn.classList.toggle('hidden', searchQuery.length === 0);
      renderProducts();
    }

    function clearSearch() {
      searchQuery = '';
      const input = document.getElementById('searchInput');
      const mInput = document.getElementById('mobileSearchInput');
      if (input) input.value = '';
      if (mInput) mInput.value = '';
      const clearBtn = document.getElementById('clearSearchBtn');
      if (clearBtn) clearBtn.classList.add('hidden');
      renderProducts();
    }

    // Sort Products
    function sortProducts(criteria) {
      if (criteria === 'price-asc') {
        ALL_PRODUCTS.sort((a, b) => a.salePrice - b.salePrice);
      } else if (criteria === 'price-desc') {
        ALL_PRODUCTS.sort((a, b) => b.salePrice - a.salePrice);
      } else if (criteria === 'rating') {
        ALL_PRODUCTS.sort((a, b) => b.rating - a.rating);
      } else {
        // featured default
        ALL_PRODUCTS.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
      }
      renderProducts();
    }

    // Render Products Grid
    function renderProducts() {
      const grid = document.getElementById('productGrid');
      const emptyState = document.getElementById('emptyCatalogState');
      const countLabel = document.getElementById('productCountLabel');

      const filtered = ALL_PRODUCTS.filter(p => {
        const matchesCat = currentFilter === 'all' || p.category === currentFilter;
        const matchesSearch = !searchQuery || 
          p.title.toLowerCase().includes(searchQuery) || 
          (p.description && p.description.toLowerCase().includes(searchQuery));
        return matchesCat && matchesSearch;
      });

      if (countLabel) {
        countLabel.innerText = 'מציג ' + filtered.length + ' מתוך ' + ALL_PRODUCTS.length + ' מוצרים';
      }

      if (filtered.length === 0) {
        grid.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
      }

      emptyState.classList.add('hidden');

      grid.innerHTML = filtered.map(p => {
        const discountPct = Math.round(((p.originalPrice - p.salePrice) / p.originalPrice) * 100);
        const imgUrl = (p.images && p.images[0]?.url) || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

        return \`
          <div class="theme-card flex flex-col justify-between overflow-hidden group">
            
            <!-- Image Frame -->
            <div class="relative aspect-square overflow-hidden bg-slate-100 cursor-pointer" onclick="openProductDetail('\${p.id}')">
              <img 
                src="\${imgUrl}" 
                alt="\${p.title}" 
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              
              <!-- Badges -->
              <div class="absolute top-3 right-3 flex flex-col gap-1 items-end">
                \${p.badge ? \`<span class="theme-badge px-2.5 py-0.5 shadow-sm">\${p.badge}</span>\` : ''}
                \${discountPct > 0 ? \`<span class="bg-red-500 text-white font-black text-[10px] px-2 py-0.5 rounded-full shadow-sm">-\${discountPct}% הנחה</span>\` : ''}
              </div>

              \${p.isFeatured ? \`
                <span class="absolute bottom-3 right-3 bg-black/75 backdrop-blur-md text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  ★ מומלץ המערכת
                </span>
              \` : ''}
            </div>

            <!-- Content Area -->
            <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div class="flex items-center justify-between text-xs mb-1 opacity-70">
                  <span class="font-bold tracking-wider" style="color: var(--accent-color);">\${p.category}</span>
                  <div class="flex items-center text-amber-500 gap-1 text-[11px]">
                    <span>★ \${p.rating || 4.9}</span>
                    <span class="opacity-60">(\${p.reviewsCount || 140})</span>
                  </div>
                </div>

                <h3 
                  onclick="openProductDetail('\${p.id}')"
                  class="font-bold text-sm sm:text-base line-clamp-2 cursor-pointer hover:underline" 
                  style="color: var(--text-main);"
                  title="\${p.title}"
                >
                  \${p.title}
                </h3>
              </div>

              <!-- Price & CTA Buttons -->
              <div class="pt-3 border-t space-y-3" style="border-color: var(--border-color);">
                <div class="flex items-baseline justify-between">
                  <div class="flex items-baseline gap-2">
                    <span class="text-xl sm:text-2xl font-black" style="color: var(--accent-color);">\${STORE.currencySymbol}\${p.salePrice}</span>
                    <span class="text-xs line-through opacity-50" style="color: var(--text-muted);">\${STORE.currencySymbol}\${p.originalPrice}</span>
                  </div>
                  <span class="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">משלוח חינם</span>
                </div>

                <div class="grid grid-cols-2 gap-2">
                  <button 
                    onclick="addToCart('\${p.id}')" 
                    class="theme-btn-primary py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>הוסף לסל</span>
                    <span>🛒</span>
                  </button>
                  <button 
                    onclick="openProductDetail('\${p.id}')" 
                    class="py-2.5 px-3 rounded-full text-xs font-bold border transition text-center cursor-pointer"
                    style="background: var(--bg-surface); border-color: var(--border-color); color: var(--text-main);"
                  >
                    צפה במוצר
                  </button>
                </div>
              </div>

            </div>

          </div>
        \`;
      }).join('');
    }

    // Open Product Detail Modal
    function openProductDetail(prodId) {
      const p = ALL_PRODUCTS.find(x => x.id === prodId);
      if (!p) return;

      const modal = document.getElementById('productDetailModal');
      const backdrop = document.getElementById('productDetailModalBackdrop');
      const content = document.getElementById('modalProductContent');
      const catLabel = document.getElementById('modalCategory');

      if (catLabel) catLabel.innerText = p.category;

      const mainImg = (p.images && p.images[0]?.url) || '';
      const thumbnails = p.images || [];

      content.innerHTML = \`
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <!-- Image Gallery Column -->
          <div class="lg:col-span-6 space-y-3">
            <div class="aspect-square rounded-2xl overflow-hidden bg-slate-100 border" style="border-color: var(--border-color);">
              <img id="detailMainImg" src="\${mainImg}" alt="\${p.title}" class="w-full h-full object-cover transition-all duration-300" />
            </div>

            \${thumbnails.length > 1 ? \`
              <div class="flex items-center gap-2 overflow-x-auto pb-2">
                \${thumbnails.map((img, idx) => \`
                  <button 
                    onclick="document.getElementById('detailMainImg').src = '\${img.url}'" 
                    class="w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition hover:opacity-100 \${idx === 0 ? 'border-amber-500' : 'opacity-60 border-transparent'}"
                  >
                    <img src="\${img.url}" class="w-full h-full object-cover" />
                  </button>
                \`).join('')}
              </div>
            \` : ''}
          </div>

          <!-- Product Buy Box Column -->
          <div class="lg:col-span-6 space-y-5 text-right">
            
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">מלאי זמין למשלוח מיידי</span>
                <span class="text-xs text-amber-500">★★★★★ (4.9 / 5)</span>
              </div>
              <h2 class="text-xl sm:text-2xl font-black leading-tight" style="color: var(--text-main);">\${p.title}</h2>
              <p class="text-xs sm:text-sm opacity-70 leading-relaxed" style="color: var(--text-muted);">\${p.description || ''}</p>
            </div>

            <!-- Price box -->
            <div class="p-3.5 rounded-2xl border flex items-center justify-between" style="background: var(--bg-surface); border-color: var(--border-color);">
              <div>
                <div class="flex items-baseline gap-2">
                  <span class="text-2xl sm:text-3xl font-black" style="color: var(--accent-color);">\${STORE.currencySymbol}\${p.salePrice}</span>
                  <span class="text-sm line-through opacity-50">\${STORE.currencySymbol}\${p.originalPrice}</span>
                </div>
                <span class="text-[11px] text-emerald-600 font-bold">חיסכון של \${STORE.currencySymbol}\${(p.originalPrice - p.salePrice).toFixed(0)} ברכישה כעת!</span>
              </div>
              <span class="text-xs bg-red-100 text-red-700 font-bold px-3 py-1 rounded-full">נותרו 7 יחידות</span>
            </div>

            <!-- Volume Discounts (Shopify-style Bundle) -->
            <div class="space-y-2">
              <span class="text-xs font-bold opacity-70">מבצע כמות (חסוך יותר):</span>
              <div class="grid grid-cols-2 gap-2 text-xs">
                <div class="p-3 rounded-xl border cursor-pointer border-amber-500 bg-amber-50/30 text-right">
                  <span class="font-bold block">1 יחידה</span>
                  <span class="opacity-70">\${STORE.currencySymbol}\${p.salePrice}</span>
                </div>
                <div class="p-3 rounded-xl border cursor-pointer border-slate-200 text-right hover:border-amber-400">
                  <div class="flex items-center justify-between">
                    <span class="font-bold">2 יחידות</span>
                    <span class="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded font-bold">15% הנחה</span>
                  </div>
                  <span class="opacity-70">\${STORE.currencySymbol}\${Math.round(p.salePrice * 1.7)}</span>
                </div>
              </div>
            </div>

            <!-- Key Marketing Benefits -->
            \${p.benefits && p.benefits.length > 0 ? \`
              <div class="space-y-2 pt-2 border-t" style="border-color: var(--border-color);">
                <span class="text-xs font-bold opacity-70">יתרונות מרכזיים:</span>
                <div class="space-y-1.5">
                  \${p.benefits.slice(0, 3).map(b => \`
                    <div class="flex items-start gap-2 text-xs">
                      <span class="text-emerald-500 font-bold">✓</span>
                      <div>
                        <strong class="font-semibold">\${b.title}:</strong>
                        <span class="opacity-80"> \${b.description}</span>
                      </div>
                    </div>
                  \`).join('')}
                </div>
              </div>
            \` : ''}

            <!-- CTA Actions -->
            <div class="space-y-2.5 pt-3">
              <button 
                onclick="addToCart('\${p.id}'); closeProductDetail();" 
                class="theme-btn-primary w-full py-3.5 px-4 text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <span>הוסף לסל עכשיו</span>
                <span>🛒</span>
              </button>
              
              <button 
                onclick="addToCart('\${p.id}'); closeProductDetail(); openCheckoutModal();" 
                class="w-full py-3 px-4 rounded-full text-xs font-bold border transition text-center cursor-pointer"
                style="background: var(--bg-surface); border-color: var(--accent-color); color: var(--accent-color);"
              >
                ⚡ קנה עכשיו בתשלום מהיר
              </button>
            </div>

          </div>

        </div>
      \`;

      modal.classList.remove('opacity-0', 'pointer-events-none');
      backdrop.classList.remove('opacity-0', 'pointer-events-none');
    }

    function closeProductDetail() {
      const modal = document.getElementById('productDetailModal');
      const backdrop = document.getElementById('productDetailModalBackdrop');
      modal.classList.add('opacity-0', 'pointer-events-none');
      backdrop.classList.add('opacity-0', 'pointer-events-none');
    }

    // Cart Management
    function addToCart(prodId) {
      const product = ALL_PRODUCTS.find(p => p.id === prodId);
      if (!product) return;

      const existing = cart.find(item => item.id === prodId);
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          id: product.id,
          title: product.title,
          price: product.salePrice,
          image: (product.images && product.images[0]?.url) || '',
          quantity: 1,
        });
      }

      updateCartUI();
      showToast('"' + product.title.slice(0, 25) + '..." נוסף לסל!');
      toggleCart(true);
    }

    function updateQuantity(prodId, delta) {
      const item = cart.find(i => i.id === prodId);
      if (!item) return;

      item.quantity += delta;
      if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== prodId);
      }
      updateCartUI();
    }

    function removeFromCart(prodId) {
      cart = cart.filter(i => i.id !== prodId);
      updateCartUI();
    }

    function updateCartUI() {
      const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

      // Badge in header
      const badge = document.getElementById('cartBadge');
      if (badge) badge.innerText = totalCount;

      // Drawer count
      const drawerCount = document.getElementById('drawerItemCount');
      if (drawerCount) drawerCount.innerText = totalCount + ' פריטים';

      // Subtotal
      const subtotalEl = document.getElementById('cartSubtotal');
      if (subtotalEl) subtotalEl.innerText = STORE.currencySymbol + subtotal;

      // Checkout Total in modal
      const checkoutTotal = document.getElementById('checkoutTotalAmount');
      if (checkoutTotal) checkoutTotal.innerText = STORE.currencySymbol + subtotal;

      // Shipping progress
      const threshold = STORE.freeShippingThreshold || 199;
      const progressPct = Math.min(100, Math.round((subtotal / threshold) * 100));
      const progressBar = document.getElementById('shippingProgressBar');
      const remainingText = document.getElementById('shippingRemainingText');

      if (progressBar) progressBar.style.width = progressPct + '%';
      if (remainingText) {
        if (subtotal >= threshold) {
          remainingText.innerText = 'מזל טוב! זכית במשלוח חינם 🎉';
          remainingText.className = 'font-bold text-emerald-600';
        } else {
          const diff = threshold - subtotal;
          remainingText.innerText = 'עוד ' + STORE.currencySymbol + diff + ' למשלוח חינם';
          remainingText.className = 'font-bold text-amber-600';
        }
      }

      // Render Item List
      const list = document.getElementById('cartItemList');
      if (!list) return;

      if (cart.length === 0) {
        list.innerHTML = \`
          <div class="text-center py-16 space-y-3">
            <div class="text-4xl">🛒</div>
            <p class="font-bold text-sm">העגלה שלך עדיין ריקה</p>
            <p class="text-xs opacity-60">הוסף מוצרים מהקטלוג והם יופיעו כאן מיידית.</p>
            <button onclick="toggleCart(false)" class="theme-btn-primary py-2 px-4 text-xs font-bold mt-2">
              המשך בקניות ‹
            </button>
          </div>
        \`;
        return;
      }

      list.innerHTML = cart.map(item => \`
        <div class="flex items-center gap-3 p-3 rounded-2xl border" style="background: var(--bg-surface); border-color: var(--border-color);">
          <img src="\${item.image}" alt="\${item.title}" class="w-16 h-16 rounded-xl object-cover shrink-0 border" />
          
          <div class="flex-1 min-w-0">
            <h4 class="font-bold text-xs line-clamp-1">\${item.title}</h4>
            <div class="text-xs font-black mt-1" style="color: var(--accent-color);">\${STORE.currencySymbol}\${item.price}</div>
            
            <div class="flex items-center gap-2 mt-2">
              <button onclick="updateQuantity('\${item.id}', -1)" class="w-6 h-6 rounded-md bg-black/5 hover:bg-black/10 flex items-center justify-center text-xs font-bold">-</button>
              <span class="text-xs font-bold px-1">\${item.quantity}</span>
              <button onclick="updateQuantity('\${item.id}', 1)" class="w-6 h-6 rounded-md bg-black/5 hover:bg-black/10 flex items-center justify-center text-xs font-bold">+</button>
            </div>
          </div>

          <button onclick="removeFromCart('\${item.id}')" class="text-red-500 hover:text-red-700 text-xs p-1">
            ✕
          </button>
        </div>
      \`).join('');
    }

    function toggleCart(open) {
      const drawer = document.getElementById('cartDrawer');
      const backdrop = document.getElementById('cartDrawerBackdrop');
      if (open) {
        drawer.classList.remove('-translate-x-full');
        backdrop.classList.remove('opacity-0', 'pointer-events-none');
      } else {
        drawer.classList.add('-translate-x-full');
        backdrop.classList.add('opacity-0', 'pointer-events-none');
      }
    }

    // Checkout Modal
    function openCheckoutModal() {
      if (cart.length === 0) {
        showToast('העגלה ריקה! הוסף מוצר לפני המעבר לתשלום');
        return;
      }
      toggleCart(false);
      const modal = document.getElementById('checkoutModal');
      const backdrop = document.getElementById('checkoutModalBackdrop');
      modal.classList.remove('opacity-0', 'pointer-events-none');
      backdrop.classList.remove('opacity-0', 'pointer-events-none');
    }

    function closeCheckoutModal() {
      const modal = document.getElementById('checkoutModal');
      const backdrop = document.getElementById('checkoutModalBackdrop');
      modal.classList.add('opacity-0', 'pointer-events-none');
      backdrop.classList.add('opacity-0', 'pointer-events-none');
    }

    function handleCheckoutSubmit(e) {
      e.preventDefault();
      const name = document.getElementById('custName').value;
      const email = document.getElementById('custEmail').value;
      const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

      const body = document.getElementById('checkoutModalBody');
      body.innerHTML = \`
        <div class="text-center py-10 space-y-4">
          <div class="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 text-3xl mx-auto flex items-center justify-center font-bold">
            ✓
          </div>
          <h3 class="text-xl font-black text-slate-800">ההזמנה התקבלה בהצלחה!</h3>
          <p class="text-sm text-slate-600">תודה רבה, \${name}! אישור הזמנה נשלח ל-\${email}.</p>
          
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-right space-y-1.5 max-w-sm mx-auto">
            <div class="flex justify-between">
              <span class="opacity-60">מספר הזמנה:</span>
              <span class="font-mono font-bold">\${orderId}</span>
            </div>
            <div class="flex justify-between">
              <span class="opacity-60">סך ששולם:</span>
              <span class="font-bold text-emerald-600">\${STORE.currencySymbol}\${subtotal}</span>
            </div>
            <div class="flex justify-between">
              <span class="opacity-60">סטטוס משלוח:</span>
              <span class="font-bold text-indigo-600">בהכנה למשלוח אקספרס</span>
            </div>
          </div>

          <div class="pt-4">
            <button onclick="cart = []; updateCartUI(); closeCheckoutModal();" class="theme-btn-primary py-3 px-8 text-sm font-bold">
              חזרה לחנות ‹
            </button>
          </div>
        </div>
      \`;
    }

    // Toast Notification helper
    function showToast(text, icon = '🛒') {
      const toast = document.getElementById('toast');
      const toastText = document.getElementById('toastText');
      const toastIcon = document.getElementById('toastIcon');
      if (!toast) return;

      toastText.innerText = text;
      toastIcon.innerText = icon;
      toast.classList.remove('translate-y-20', 'opacity-0');

      setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
      }, 3500);
    }

    function resetView() {
      filterCategory('all');
      clearSearch();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function scrollToFeatured() {
      const el = document.getElementById('catalog');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  </script>

</body>
</html>`;
  }

  private getThemeStyles(theme: ThemeStyle): {
    css: string;
    fontBody: string;
    fontHeading: string;
  } {
    switch (theme) {
      case ThemeStyle.LUXURY_EDITORIAL:
        return {
          fontHeading: "'Playfair Display', Georgia, serif",
          fontBody: "'Assistant', -apple-system, sans-serif",
          css: `
            :root {
              --bg-body: radial-gradient(circle at 50% 0%, #FAF0E4 0%, #FAF7F2 50%, #F5F0E8 100%);
              --bg-surface: #FAF7F2;
              --bg-card: #FFFFFF;
              --nav-bg: rgba(250, 247, 242, 0.90);
              --text-main: #1C1917;
              --text-muted: #78716C;
              --border-color: rgba(229, 221, 209, 0.9);
              --input-bg: #FFFFFF;
              --hero-bg: radial-gradient(ellipse at 70% 30%, #F5EBE0 0%, #FAF7F2 70%);

              --accent-color: #A8824B;
              --accent-gradient: linear-gradient(135deg, #B89255 0%, #8C6830 100%);
              --accent-contrast: #FFFFFF;

              --btn-primary-bg: #1C1917;
              --btn-primary-text: #FAF7F2;
              --btn-primary-border: 1px solid #1C1917;
              --btn-primary-hover-bg: #8C6830;
              --btn-primary-hover-text: #FFFFFF;
              --btn-radius: 9999px;
              --btn-shadow: 0 4px 15px rgba(28, 25, 23, 0.12);
              --btn-hover-shadow: 0 8px 25px rgba(140, 104, 48, 0.25);
              --btn-hover-transform: translateY(-1px);

              --card-radius: 20px;
              --card-border: 1px solid rgba(229, 221, 209, 0.85);
              --card-shadow: 0 4px 20px -2px rgba(28, 25, 23, 0.04);
              --card-hover-shadow: 0 16px 36px -6px rgba(140, 104, 48, 0.12);
              --card-hover-transform: translateY(-4px);

              --badge-bg: #1C1917;
              --badge-text: #E7D5BA;
              --badge-border: 1px solid #B89255;
              --badge-radius: 9999px;

              --pill-bg: #F5EBE0;
              --cart-badge-bg: #8C6830;
              --cart-badge-text: #FFFFFF;
            }
            .theme-announcement {
              background: #1C1917;
              color: #E7D5BA;
              border-color: rgba(184, 146, 85, 0.3);
            }
          `,
        };

      case ThemeStyle.MODERN_MINIMAL:
        return {
          fontHeading: "'Plus Jakarta Sans', 'Heebo', sans-serif",
          fontBody: "'Heebo', -apple-system, sans-serif",
          css: `
            :root {
              --bg-body: radial-gradient(circle at 80% 0%, #EBF2FE 0%, #F4F6F9 60%, #ECEFF4 100%);
              --bg-surface: #F4F6F9;
              --bg-card: #FFFFFF;
              --nav-bg: rgba(255, 255, 255, 0.88);
              --text-main: #0F172A;
              --text-muted: #64748B;
              --border-color: #E2E8F0;
              --input-bg: #FFFFFF;
              --hero-bg: radial-gradient(circle at 50% 20%, #E0ECFF 0%, #F4F6F9 70%);

              --accent-color: #0071E3;
              --accent-gradient: linear-gradient(135deg, #0071E3 0%, #0056B3 100%);
              --accent-contrast: #FFFFFF;

              --btn-primary-bg: #0071E3;
              --btn-primary-text: #FFFFFF;
              --btn-primary-border: 1px solid #0071E3;
              --btn-primary-hover-bg: #0056B3;
              --btn-primary-hover-text: #FFFFFF;
              --btn-radius: 9999px;
              --btn-shadow: 0 4px 14px rgba(0, 113, 227, 0.25);
              --btn-hover-shadow: 0 6px 20px rgba(0, 113, 227, 0.35);
              --btn-hover-transform: scale(1.02);

              --card-radius: 24px;
              --card-border: 1px solid #E2E8F0;
              --card-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
              --card-hover-shadow: 0 16px 32px rgba(0, 113, 227, 0.10);
              --card-hover-transform: translateY(-3px);

              --badge-bg: #EFF6FF;
              --badge-text: #1D4ED8;
              --badge-border: 1px solid #BFDBFE;
              --badge-radius: 9999px;

              --pill-bg: #EFF6FF;
              --cart-badge-bg: #0071E3;
              --cart-badge-text: #FFFFFF;
            }
            .theme-announcement {
              background: #0F172A;
              color: #F8FAFC;
              border-color: #1E293B;
            }
          `,
        };

      case ThemeStyle.NEO_BRUTALIST:
        return {
          fontHeading: "'Heebo', sans-serif",
          fontBody: "'Heebo', sans-serif",
          css: `
            :root {
              --bg-body: #FFFDF8;
              --bg-surface: #FFF9EE;
              --bg-card: #FFFFFF;
              --nav-bg: #FFFDF8;
              --text-main: #000000;
              --text-muted: #4B5563;
              --border-color: #000000;
              --input-bg: #FFFFFF;
              --hero-bg: #FFF5DD;

              --accent-color: #000000;
              --accent-gradient: linear-gradient(135deg, #D4FF00 0%, #A5D900 100%);
              --accent-contrast: #000000;

              --btn-primary-bg: #D4FF00;
              --btn-primary-text: #000000;
              --btn-primary-border: 2px solid #000000;
              --btn-primary-hover-bg: #000000;
              --btn-primary-hover-text: #D4FF00;
              --btn-radius: 12px;
              --btn-shadow: 3px 3px 0px #000000;
              --btn-hover-shadow: 5px 5px 0px #000000;
              --btn-hover-transform: translate(-2px, -2px);

              --card-radius: 16px;
              --card-border: 2.5px solid #000000;
              --card-shadow: 4px 4px 0px #000000;
              --card-hover-shadow: 7px 7px 0px #000000;
              --card-hover-transform: translate(-3px, -3px);

              --badge-bg: #FF5500;
              --badge-text: #FFFFFF;
              --badge-border: 1.5px solid #000000;
              --badge-radius: 6px;

              --pill-bg: #FFF0C2;
              --cart-badge-bg: #000000;
              --cart-badge-text: #D4FF00;
            }
            .theme-announcement {
              background: #000000;
              color: #D4FF00;
              border-color: #000000;
            }
          `,
        };

      case ThemeStyle.DARK_LUXE:
        return {
          fontHeading: "'Plus Jakarta Sans', 'Heebo', sans-serif",
          fontBody: "'Heebo', sans-serif",
          css: `
            :root {
              --bg-body: radial-gradient(circle at 50% 0%, #17243B 0%, #0B0F17 60%, #070A10 100%);
              --bg-surface: #111827;
              --bg-card: rgba(22, 31, 48, 0.85);
              --nav-bg: rgba(11, 15, 23, 0.92);
              --text-main: #F8FAFC;
              --text-muted: #94A3B8;
              --border-color: rgba(255, 255, 255, 0.12);
              --input-bg: #1E293B;
              --hero-bg: radial-gradient(circle at 60% 30%, #1E3A5F 0%, #0B0F17 80%);

              --accent-color: #10B981;
              --accent-gradient: linear-gradient(135deg, #10B981 0%, #059669 100%);
              --accent-contrast: #000000;

              --btn-primary-bg: #10B981;
              --btn-primary-text: #052E16;
              --btn-primary-border: 1px solid #10B981;
              --btn-primary-hover-bg: #34D399;
              --btn-primary-hover-text: #052E16;
              --btn-radius: 9999px;
              --btn-shadow: 0 4px 18px rgba(16, 185, 129, 0.35);
              --btn-hover-shadow: 0 8px 25px rgba(16, 185, 129, 0.50);
              --btn-hover-transform: translateY(-2px);

              --card-radius: 22px;
              --card-border: 1px solid rgba(255, 255, 255, 0.12);
              --card-shadow: 0 8px 30px rgba(0, 0, 0, 0.5);
              --card-hover-shadow: 0 16px 40px rgba(16, 185, 129, 0.18);
              --card-hover-transform: translateY(-4px);

              --badge-bg: rgba(16, 185, 129, 0.15);
              --badge-text: #34D399;
              --badge-border: 1px solid rgba(16, 185, 129, 0.4);
              --badge-radius: 9999px;

              --pill-bg: rgba(255, 255, 255, 0.08);
              --cart-badge-bg: #10B981;
              --cart-badge-text: #000000;
            }
            .theme-announcement {
              background: #030712;
              color: #34D399;
              border-color: rgba(255, 255, 255, 0.1);
            }
          `,
        };
    }
  }
}

export const storefrontRendererService = new StorefrontRendererService();
