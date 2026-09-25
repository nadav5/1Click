import axios from 'axios';
import { ProjectModel, ProjectStatus, TargetLanguage, DesignStyle } from '../models/project.model';
import { workerProducer } from '../config/kafka';
import { config } from '../config/env';
import { ScrapedProduct } from './scraper.service';
import { GeneratedCopy } from './copywriter.service';
import { ImageAsset } from './image-studio.service';

export interface GeneratedStore {
  reactCode: string;
  htmlBundle: string;
}

export class UIBuilderService {
  public async buildStore(
    projectId: string,
    rawProduct: ScrapedProduct,
    copy: GeneratedCopy,
    images: ImageAsset[],
    language: TargetLanguage = TargetLanguage.EN,
    style: DesignStyle = DesignStyle.MINIMALIST
  ): Promise<GeneratedStore> {
    console.log(`[UIBuilderService] Building React store for project ${projectId} (${language}, ${style})...`);

    await this.notifyGateway(
      projectId,
      ProjectStatus.UI_BUILDING,
      'GENERATING_REACT_STORE',
      language === TargetLanguage.HE ? 'מרכיב קומפוננטות React, מבנה המרות ואפקטים ויזואליים...' : 'Constructing high-converting React store components and layout...'
    );

    const isHebrew = language === TargetLanguage.HE;
    const heroImage = images.find((i) => i.type === 'hero')?.url || rawProduct.images[0];
    const lifestyleImage = images.find((i) => i.type === 'lifestyle')?.url || heroImage;
    const beforeAfterImage = images.find((i) => i.type === 'before_after')?.url || heroImage;

    // Build the standalone HTML preview bundle with Tailwind and React-like interactive JS
    const htmlBundle = this.generateHtmlPreview({
      brandName: copy.brandName,
      tagline: copy.tagline,
      heroHeadline: copy.heroHeadline,
      heroSubheadline: copy.heroSubheadline,
      salePrice: rawProduct.salePrice,
      originalPrice: rawProduct.originalPrice,
      currency: rawProduct.currency,
      heroImage,
      lifestyleImage,
      beforeAfterImage,
      marketingHooks: copy.marketingHooks,
      painPoints: copy.painPoints,
      solutions: copy.solutions,
      benefits: copy.benefits,
      faqs: copy.faqs,
      guaranteeText: copy.guaranteeText,
      ctaText: copy.ctaText,
      isHebrew,
      style,
      rating: rawProduct.rating,
      reviewsCount: rawProduct.reviewsCount,
    });

    const reactCode = this.generateReactCode({
      copy,
      rawProduct,
      heroImage,
      isHebrew,
      style,
    });

    const generatedStoreCode = {
      reactCode,
      htmlBundle,
    };

    // Save to MongoDB
    await ProjectModel.findByIdAndUpdate(projectId, {
      status: ProjectStatus.COMPLETED,
      progressStep: 'STORE_READY',
      generatedStoreCode,
      $push: {
        history: {
          status: ProjectStatus.COMPLETED,
          message: `E-commerce single-product store successfully generated with React & Tailwind CSS.`,
          timestamp: new Date(),
        },
      },
    });

    await this.notifyGateway(
      projectId,
      ProjectStatus.COMPLETED,
      'STORE_READY',
      isHebrew ? 'החנות שלך מוכנה! ניתן לצפות בתצוגה המקדימה ולהוריד את הקוד.' : 'Your store is ready! View the live preview or download the source code.'
    );

    // Publish to Kafka topic
    await workerProducer.send({
      topic: config.kafka.topics.uiCompleted,
      messages: [
        {
          key: projectId,
          value: JSON.stringify({
            projectId,
            status: ProjectStatus.COMPLETED,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    });

    console.log(`[UIBuilderService] Store successfully built! Published to ${config.kafka.topics.uiCompleted}`);
    return { reactCode, htmlBundle };
  }

  private generateHtmlPreview(props: any): string {
    const dir = props.isHebrew ? 'rtl' : 'ltr';
    const lang = props.isHebrew ? 'he' : 'en';

    return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${props.brandName} — ${props.tagline}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --color-fog-white: #f5f5f7;
      --color-pure-white: #ffffff;
      --color-obsidian: #1d1d1f;
      --color-pewter: #707070;
      --color-pale-mist: #d6d6d6;
      --color-iris-blue: #0071e3;
      --color-sapphire: #0066cc;
      --color-ice-wash: #aad0f6;
    }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', ${props.isHebrew ? "'Heebo'" : "'Plus Jakarta Sans'"}, system-ui, sans-serif;
      background-color: #f5f5f7;
      color: #1d1d1f;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }
    .headline-display {
      font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', ${props.isHebrew ? "'Heebo'" : "'Plus Jakarta Sans'"}, system-ui, sans-serif;
      letter-spacing: -0.025em;
      line-height: 1.08;
    }
    svg { display: inline-block; vertical-align: middle; max-width: 100%; }
    img { max-width: 100%; height: auto; }
    .pill-btn {
      border-radius: 980px;
      padding: 11px 21px;
      font-size: 14px;
      font-weight: 400;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      text-decoration: none;
    }
  </style>
</head>
<body class="bg-[#f5f5f7] text-[#1d1d1f] antialiased pb-20 selection:bg-[#0071e3] selection:text-white">

  <!-- 1. Apple 44px Frosted Nav Bar -->
  <header class="sticky top-0 z-50 h-[44px] w-full bg-white/80 backdrop-blur-xl border-b border-[#d6d6d6]/70">
    <div class="max-w-[980px] mx-auto h-full px-4 flex items-center justify-between text-[12px] text-[#1d1d1f]">
      <div class="flex items-center gap-2 font-semibold tracking-tight text-[14px]">
        <span class="w-4 h-4 rounded-full bg-[#1d1d1f] text-white flex items-center justify-center text-[9px] font-bold">✦</span>
        <span>${props.brandName}</span>
      </div>

      <nav class="hidden md:flex items-center gap-6 text-[#1d1d1f] font-normal">
        <a href="#overview" class="hover:text-[#707070] transition">סקירה כללית</a>
        <a href="#specs" class="hover:text-[#707070] transition">מפרט טכני</a>
        <a href="#comparison" class="hover:text-[#707070] transition">השוואה</a>
        <a href="#faqs" class="hover:text-[#707070] transition">שאלות נפוצות</a>
      </nav>

      <div>
        <a href="#buy" class="pill-btn bg-[#0071e3] hover:bg-[#0077ed] text-white text-[12px] py-1.5 px-3.5">
          ${props.isHebrew ? 'הזמן עכשיו' : 'Order Now'}
        </a>
      </div>
    </div>
  </header>

  <!-- 2. Global Message Ribbon -->
  <div class="bg-white border-b border-[#d6d6d6]/60 py-2.5 px-4 text-center text-[12px] text-[#1d1d1f] font-normal">
    <span>${props.isHebrew ? 'מבצע השקה מיוחד: 50% הנחה ומשלוח מהיר חינם עד הבית.' : 'Special Launch Offer: 50% discount and free express shipping.'}</span>
    <span class="text-[#0066cc] font-medium mr-1.5" id="countdown-timer">14:59</span>
    <a href="#buy" class="text-[#0066cc] hover:underline font-normal mr-1.5 inline-flex items-center gap-0.5">
      <span>${props.isHebrew ? 'לפרטים ורכישה' : 'Shop now'}</span>
      <span class="text-[10px]">‹</span>
    </a>
  </div>

  <!-- 3. Product Hero Section (Apple Museum Gallery) -->
  <section id="overview" class="pt-16 pb-20 px-4 text-center bg-[#f5f5f7]">
    <div class="max-w-[980px] mx-auto space-y-4">
      
      <!-- Wordmark / Tagline -->
      <div class="text-[14px] font-semibold text-[#707070] tracking-wide">
        ${props.tagline}
      </div>

      <!-- Main Headline: 56px SF Pro Display -->
      <h1 class="headline-display text-[38px] sm:text-[52px] lg:text-[56px] font-semibold text-[#1d1d1f] max-w-[820px] mx-auto">
        ${props.heroHeadline}
      </h1>

      <!-- Subhead: 21px SF Pro Display -->
      <p class="text-[18px] sm:text-[21px] text-[#707070] font-normal max-w-[680px] mx-auto leading-[1.35]">
        ${props.heroSubheadline}
      </p>

      <!-- Pricing Line -->
      <div class="pt-2 flex items-center justify-center gap-2 text-[17px] text-[#1d1d1f]">
        <span class="font-semibold text-[22px]">$${props.salePrice}</span>
        <span class="text-[#707070] line-through text-[16px]">$${props.originalPrice}</span>
        <span class="text-[12px] text-[#1b7a2b] bg-[#e3f9e5] px-2 py-0.5 rounded-full font-medium">
          ${props.isHebrew ? `חיסכון של $${(props.originalPrice - props.salePrice).toFixed(2)}` : `Save $${(props.originalPrice - props.salePrice).toFixed(2)}`}
        </span>
      </div>

      <!-- Apple Centered Button Pair -->
      <div class="pt-4 flex items-center justify-center gap-3" id="buy">
        <a href="#order" class="pill-btn bg-[#0071e3] hover:bg-[#0077ed] text-white">
          ${props.ctaText}
        </a>
        <a href="#specs" class="pill-btn border border-[#0066cc] text-[#0066cc] hover:bg-[#0066cc]/5">
          ${props.isHebrew ? 'מידע נוסף' : 'Learn more'}
        </a>
      </div>

      <!-- Large Floating Product Render (No Cards, Museum Gallery Pedestal) -->
      <div class="pt-10 max-w-[760px] mx-auto">
        <div class="relative overflow-hidden rounded-[28px] bg-white border border-[#d6d6d6]/60 p-4 transition duration-500">
          <img src="${props.heroImage}" alt="${props.brandName}" class="w-full h-auto object-cover rounded-[20px]" id="main-hero-img" />
        </div>

        <!-- Thumbnail Selector -->
        <div class="flex items-center justify-center gap-2.5 pt-4">
          <button onclick="document.getElementById('main-hero-img').src='${props.heroImage}'" class="w-16 h-12 rounded-[10px] overflow-hidden border border-[#0071e3] transition focus:outline-none">
            <img src="${props.heroImage}" class="w-full h-full object-cover" />
          </button>
          <button onclick="document.getElementById('main-hero-img').src='${props.lifestyleImage}'" class="w-16 h-12 rounded-[10px] overflow-hidden border border-[#d6d6d6] hover:border-[#707070] transition focus:outline-none">
            <img src="${props.lifestyleImage}" class="w-full h-full object-cover" />
          </button>
          <button onclick="document.getElementById('main-hero-img').src='${props.beforeAfterImage}'" class="w-16 h-12 rounded-[10px] overflow-hidden border border-[#d6d6d6] hover:border-[#707070] transition focus:outline-none">
            <img src="${props.beforeAfterImage}" class="w-full h-full object-cover" />
          </button>
        </div>
      </div>

    </div>
  </section>

  <!-- 4. Key Metrics Strip (Pure White Section Wash) -->
  <section class="py-12 bg-white border-y border-[#d6d6d6]/60">
    <div class="max-w-[980px] mx-auto px-4">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        <div>
          <div class="text-[34px] font-semibold text-[#1d1d1f] tracking-tight">10,000+</div>
          <div class="text-[12px] text-[#707070] mt-1">${props.isHebrew ? 'לקוחות מרוצים ברחבי העולם' : 'Satisfied Global Customers'}</div>
        </div>
        <div>
          <div class="text-[34px] font-semibold text-[#1d1d1f] tracking-tight">4.9 ★</div>
          <div class="text-[12px] text-[#707070] mt-1">${props.isHebrew ? 'ציון איכות מאומת' : 'Verified Average Rating'}</div>
        </div>
        <div>
          <div class="text-[34px] font-semibold text-[#1d1d1f] tracking-tight">30 יום</div>
          <div class="text-[12px] text-[#707070] mt-1">${props.isHebrew ? 'אחריות החזר כספי מלא' : 'Money-Back Guarantee'}</div>
        </div>
        <div>
          <div class="text-[34px] font-semibold text-[#1d1d1f] tracking-tight">חינם</div>
          <div class="text-[12px] text-[#707070] mt-1">${props.isHebrew ? 'משלוח מהיר עד דלת הבית' : 'Free Express Delivery'}</div>
        </div>
      </div>
    </div>
  </section>

  <!-- 5. Features Grid (Ice Wash Section Wash: #aad0f6 / soft blue) -->
  <section id="specs" class="py-20 px-4 bg-gradient-to-b from-[#f5f5f7] to-[#ffffff]">
    <div class="max-w-[980px] mx-auto space-y-12">
      <div class="text-center space-y-2">
        <h2 class="headline-display text-[32px] sm:text-[40px] font-semibold text-[#1d1d1f]">
          ${props.isHebrew ? 'הנדסה מדויקת. ללא פשרות.' : 'Engineered for Perfection.'}
        </h2>
        <p class="text-[17px] text-[#707070] max-w-[600px] mx-auto">
          ${props.isHebrew ? 'כל פרט במוצר תוכנן בקפידה כדי להעניק לך חוויית שימוש מושלמת.' : 'Every detail meticulously designed to deliver an uncompromising experience.'}
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        ${props.benefits
          .map(
            (b: any) => `
          <div class="bg-white border border-[#d6d6d6]/80 rounded-[20px] p-8 text-right space-y-3 transition hover:border-[#707070]/60">
            <div class="w-10 h-10 rounded-full bg-[#f5f5f7] flex items-center justify-center text-[#1d1d1f] text-[16px] font-bold">
              ✦
            </div>
            <h3 class="text-[18px] font-semibold text-[#1d1d1f]">${b.title}</h3>
            <p class="text-[14px] text-[#707070] leading-[1.5]">${b.description}</p>
          </div>`
          )
          .join('')}
      </div>
    </div>
  </section>

  <!-- 6. Before vs After / Comparison Section -->
  <section id="comparison" class="py-20 px-4 bg-[#f5f5f7] border-t border-[#d6d6d6]/60">
    <div class="max-w-[820px] mx-auto space-y-10">
      <div class="text-center space-y-2">
        <h2 class="headline-display text-[32px] sm:text-[40px] font-semibold text-[#1d1d1f]">
          ${props.isHebrew ? 'השוואה: למה לבחור ב-' + props.brandName : 'Why Choose ' + props.brandName}
        </h2>
        <p class="text-[17px] text-[#707070]">
          ${props.isHebrew ? 'ההבדל בין מוצרים רגילים בשוק לבין פתרון הפרימיום שלנו' : 'The clear difference between traditional products and our solution'}
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Traditional Alternatives -->
        <div class="bg-[#ffffff] border border-[#d6d6d6] rounded-[20px] p-6 sm:p-8 space-y-4">
          <div class="text-[15px] font-semibold text-[#707070]">
            ${props.isHebrew ? 'מוצרים רגילים בשוק' : 'Traditional Alternatives'}
          </div>
          <ul class="space-y-3">
            ${props.painPoints
              .map(
                (p: string) => `
              <li class="flex items-start gap-2.5 text-[14px] text-[#707070]">
                <span class="text-[#d70015] font-bold text-[13px] shrink-0 mt-0.5">✕</span>
                <span>${p}</span>
              </li>`
              )
              .join('')}
          </ul>
        </div>

        <!-- Our Solution -->
        <div class="bg-white border-2 border-[#0071e3] rounded-[20px] p-6 sm:p-8 space-y-4">
          <div class="text-[15px] font-semibold text-[#0071e3] flex items-center justify-between">
            <span>${props.brandName}</span>
            <span class="text-[11px] bg-[#0071e3]/10 text-[#0071e3] px-2 py-0.5 rounded-full font-medium">מומלץ</span>
          </div>
          <ul class="space-y-3">
            ${props.solutions
              .map(
                (s: string) => `
              <li class="flex items-start gap-2.5 text-[14px] text-[#1d1d1f]">
                <span class="text-[#34c759] font-bold text-[13px] shrink-0 mt-0.5">✓</span>
                <span>${s}</span>
              </li>`
              )
              .join('')}
          </ul>
        </div>
      </div>
    </div>
  </section>

  <!-- 7. Interactive FAQ Accordion -->
  <section id="faqs" class="py-20 px-4 bg-white border-t border-[#d6d6d6]/60">
    <div class="max-w-[720px] mx-auto space-y-8">
      <div class="text-center space-y-2">
        <h2 class="headline-display text-[32px] sm:text-[40px] font-semibold text-[#1d1d1f]">
          ${props.isHebrew ? 'שאלות ותשובות' : 'Frequently Asked Questions'}
        </h2>
        <p class="text-[17px] text-[#707070]">
          ${props.isHebrew ? 'כל מה שחשוב לדעת לפני ההזמנה' : 'Everything you need to know before ordering'}
        </p>
      </div>

      <div class="divide-y divide-[#d6d6d6] border-y border-[#d6d6d6]">
        ${props.faqs
          .map(
            (faq: any, idx: number) => `
          <div class="py-4">
            <button class="w-full text-right flex items-center justify-between font-normal text-[17px] text-[#1d1d1f] hover:text-[#0066cc] transition py-1" onclick="toggleFaq(${idx})">
              <span>${faq.question}</span>
              <span class="text-[#707070] font-light text-[22px] transition-transform duration-200" id="faq-icon-${idx}">+</span>
            </button>
            <div class="hidden pt-2 pb-3 text-[15px] text-[#707070] leading-[1.47]" id="faq-answer-${idx}">
              ${faq.answer}
            </div>
          </div>`
          )
          .join('')}
      </div>
    </div>
  </section>

  <!-- 8. Guarantee & Final Call to Action -->
  <section id="order" class="py-20 px-4 bg-[#f5f5f7] border-t border-[#d6d6d6]/60 text-center">
    <div class="max-w-[600px] mx-auto space-y-5">
      <div class="w-12 h-12 rounded-full bg-white border border-[#d6d6d6] flex items-center justify-center text-[#1d1d1f] mx-auto text-[18px]">
        🛡️
      </div>
      <h2 class="headline-display text-[28px] sm:text-[36px] font-semibold text-[#1d1d1f]">
        30 ימי ניסיון ללא סיכון
      </h2>
      <p class="text-[17px] text-[#707070] leading-[1.47]">
        ${props.guaranteeText}
      </p>
      <div class="pt-2">
        <a href="#buy" class="pill-btn bg-[#0071e3] hover:bg-[#0077ed] text-white text-[15px] px-8 py-3.5">
          ${props.ctaText}
        </a>
      </div>
    </div>
  </section>

  <!-- 9. Sticky Mobile Purchase Bar -->
  <div class="fixed bottom-0 inset-x-0 bg-white/90 backdrop-blur-xl border-t border-[#d6d6d6] p-3 sm:hidden z-50 flex items-center justify-between gap-4">
    <div>
      <div class="text-[17px] font-semibold text-[#1d1d1f]">$${props.salePrice}</div>
      <div class="text-[11px] text-[#1b7a2b] font-medium">${props.isHebrew ? 'משלוח מהיר חינם' : 'Free Express Shipping'}</div>
    </div>
    <a href="#buy" class="pill-btn bg-[#0071e3] text-white text-[13px] py-2 px-5">
      ${props.isHebrew ? 'הזמן עכשיו' : 'Order Now'}
    </a>
  </div>

  <!-- 10. Apple Footer -->
  <footer class="bg-[#f5f5f7] border-t border-[#d6d6d6] py-10 px-4 text-center text-[12px] text-[#707070] leading-[1.33]">
    <div class="max-w-[980px] mx-auto space-y-2">
      <p>© 2026 ${props.brandName}. כל הזכויות שמורות.</p>
      <p class="text-[#858585]">רכישה מאובטחת בהצפנת SSL 256-bit • תמיכה ב-Apple Pay וכרטיסי אשראי • משלוח מבוטח עד דלת הבית.</p>
    </div>
  </footer>

  <script>
    function toggleFaq(idx) {
      var ans = document.getElementById('faq-answer-' + idx);
      var icon = document.getElementById('faq-icon-' + idx);
      if (ans.classList.contains('hidden')) {
        ans.classList.remove('hidden');
        icon.innerText = '−';
      } else {
        ans.classList.add('hidden');
        icon.innerText = '+';
      }
    }

    // Countdown Timer logic
    var totalSeconds = 14 * 60 + 59;
    var timerEl = document.getElementById('countdown-timer');
    setInterval(function() {
      if (totalSeconds <= 0) return;
      totalSeconds--;
      var m = Math.floor(totalSeconds / 60);
      var s = totalSeconds % 60;
      if (timerEl) {
        timerEl.innerText = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      }
    }, 1000);
  </script>
</body>
</html>`;
  }

  private generateReactCode(props: any): string {
    return `import React, { useState, useEffect } from 'react';

export default function SingleProductStore() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [countdown, setCountdown] = useState({ minutes: 14, seconds: 59 });

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { minutes: prev.minutes - 1, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Announcement Bar */}
      <div className="bg-slate-900 text-white py-2 text-center text-sm font-semibold">
        ⚡ 50% OFF Flash Sale | Ends in {countdown.minutes}:{countdown.seconds < 10 ? '0' : ''}{countdown.seconds}
      </div>

      {/* Header */}
      <header className="bg-white border-b border-slate-200 py-4 px-6 flex justify-between items-center sticky top-0 z-40">
        <h1 className="text-xl font-extrabold text-indigo-600">${props.copy.brandName}</h1>
        <a href="#buy" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-sm">
          Order Now
        </a>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="rounded-3xl overflow-hidden shadow-xl border border-slate-200">
          <img src="${props.heroImage}" alt="${props.copy.brandName}" className="w-full object-cover" />
        </div>

        <div className="space-y-6">
          <span className="text-indigo-600 font-bold uppercase tracking-wider text-xs">Verified Breakthrough</span>
          <h2 className="text-4xl font-black text-slate-900 leading-tight">${props.copy.heroHeadline}</h2>
          <p className="text-slate-600 text-lg">${props.copy.heroSubheadline}</p>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-black text-slate-900">$${props.rawProduct.salePrice}</span>
            <span className="text-xl text-slate-400 line-through">$${props.rawProduct.originalPrice}</span>
          </div>

          <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg">
            ${props.copy.ctaText}
          </button>
        </div>
      </main>
    </div>
  );
}`;
  }

  private async notifyGateway(projectId: string, status: ProjectStatus, progressStep: string, message: string) {
    try {
      await axios.patch(`${config.gatewayUrl}/api/projects/${projectId}/status`, {
        status,
        progressStep,
        message,
      });
    } catch {}
  }
}

export const uiBuilderService = new UIBuilderService();
