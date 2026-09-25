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

    const accentColor = props.style === 'aggressive' ? 'from-amber-500 to-red-600' : props.style === 'luxury' ? 'from-amber-400 to-yellow-600' : 'from-indigo-600 to-blue-500';
    const primaryBtnColor = props.style === 'aggressive' ? 'bg-red-600 hover:bg-red-700 shadow-red-500/30' : props.style === 'luxury' ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/30' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/30';

    return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${props.brandName} - ${props.tagline}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Heebo:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { font-family: ${props.isHebrew ? "'Heebo', system-ui, sans-serif" : "'Plus Jakarta Sans', system-ui, sans-serif"}; margin: 0; padding: 0; }
    svg { display: inline-block; vertical-align: middle; max-width: 100%; }
    img { max-width: 100%; height: auto; }
    .animate-pulse-slow { animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
  </style>
</head>
<body class="bg-slate-50 text-slate-900 antialiased selection:bg-indigo-500 selection:text-white pb-24">

  <!-- 1. Top Urgency Announcement Bar -->
  <div class="bg-slate-900 text-white text-xs sm:text-sm py-2 px-4 text-center font-medium flex items-center justify-center gap-2">
    <span class="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
    <span>${props.isHebrew ? '⚡ מבצע השקה מיוחד: 50% הנחה + משלוח מהיר חינם לזמן מוגבל!' : '⚡ Flash Launch Sale: 50% OFF + Free Express Shipping Today Only!'}</span>
    <span class="bg-red-500/20 text-red-300 font-mono text-xs px-2 py-0.5 rounded border border-red-500/30" id="countdown-timer">14:59</span>
  </div>

  <!-- 2. Sticky Header -->
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-tr ${accentColor} flex items-center justify-center text-white font-black text-xl shadow-md">
          ${props.brandName.charAt(0)}
        </div>
        <span class="text-xl font-extrabold tracking-tight text-slate-900">${props.brandName}</span>
      </div>

      <div class="flex items-center gap-4">
        <div class="hidden sm:flex items-center text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
          <svg width="16" height="16" style="width: 16px; height: 16px; min-width: 16px;" class="w-4 h-4 mr-1 text-emerald-600" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path></svg>
          ${props.isHebrew ? 'רכישה מאובטחת SSL 256-bit' : '256-Bit SSL Encrypted'}
        </div>
        <a href="#buy" class="${primaryBtnColor} text-white font-bold text-sm px-4 py-2 rounded-xl transition duration-200 shadow-md">
          ${props.isHebrew ? 'הזמן עכשיו' : 'Order Now'}
        </a>
      </div>
    </div>
  </header>

  <!-- 3. Hero Section (Master Prompt Spec) -->
  <section class="pt-8 pb-14 px-4 sm:px-6 max-w-6xl mx-auto">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      
      <!-- Image Gallery -->
      <div class="lg:col-span-6 space-y-4">
        <div class="relative overflow-hidden rounded-3xl bg-white border border-slate-200 shadow-xl group aspect-square flex items-center justify-center">
          <img src="${props.heroImage}" alt="${props.brandName}" class="w-full h-full object-cover transition duration-500 group-hover:scale-105" id="main-hero-img" />
          <div class="absolute top-4 left-4 bg-red-600 text-white font-black text-xs px-3 py-1.5 rounded-full shadow-lg uppercase tracking-wider">
            ${props.isHebrew ? '50% הנחה' : '50% OFF'}
          </div>
          <div class="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5">
            <span>⭐ ${props.rating} / 5</span>
            <span class="text-slate-300">(${props.reviewsCount} ${props.isHebrew ? 'ביקורות' : 'reviews'})</span>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-3">
          <img src="${props.heroImage}" class="h-20 w-full object-cover rounded-xl border-2 border-indigo-600 cursor-pointer shadow-sm hover:opacity-90 transition" onclick="document.getElementById('main-hero-img').src=this.src" />
          <img src="${props.lifestyleImage}" class="h-20 w-full object-cover rounded-xl border border-slate-200 cursor-pointer shadow-sm hover:opacity-90 transition" onclick="document.getElementById('main-hero-img').src=this.src" />
          <img src="${props.beforeAfterImage}" class="h-20 w-full object-cover rounded-xl border border-slate-200 cursor-pointer shadow-sm hover:opacity-90 transition" onclick="document.getElementById('main-hero-img').src=this.src" />
        </div>
      </div>

      <!-- Hero Copy & Offer Box -->
      <div class="lg:col-span-6 space-y-6">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-wide">
          <span>✨ ${props.tagline}</span>
        </div>

        <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          ${props.heroHeadline}
        </h1>

        <p class="text-base sm:text-lg text-slate-600 leading-relaxed">
          ${props.heroSubheadline}
        </p>

        <!-- Pricing Card -->
        <div class="p-5 rounded-2xl bg-white border-2 border-indigo-100 shadow-md space-y-4">
          <div class="flex items-baseline gap-3">
            <span class="text-4xl font-black text-slate-900">$${props.salePrice}</span>
            <span class="text-xl text-slate-400 line-through">$${props.originalPrice}</span>
            <span class="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-md">
              ${props.isHebrew ? `חסכון של $${(props.originalPrice - props.salePrice).toFixed(2)}` : `Save $${(props.originalPrice - props.salePrice).toFixed(2)}`}
            </span>
          </div>

          <!-- Bullet Points -->
          <ul class="space-y-2.5 pt-2">
            ${props.marketingHooks
              .map(
                (hook: string) => `
              <li class="flex items-start gap-2.5 text-sm text-slate-700 font-medium">
                <svg width="20" height="20" style="width: 20px; height: 20px; min-width: 20px;" class="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg>
                <span>${hook}</span>
              </li>`
              )
              .join('')}
          </ul>

          <!-- Primary CTA Button -->
          <div id="buy" class="pt-2">
            <button class="w-full ${primaryBtnColor} text-white text-lg font-black py-4 px-6 rounded-2xl shadow-xl hover:shadow-2xl transition duration-200 transform hover:-translate-y-0.5 flex items-center justify-center gap-2 group">
              <span>${props.ctaText}</span>
              <svg width="20" height="20" style="width: 20px; height: 20px; min-width: 20px;" class="w-5 h-5 transition duration-200 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </button>
            <p class="text-center text-xs text-slate-500 mt-2.5 flex items-center justify-center gap-1.5">
              <svg width="16" height="16" style="width: 16px; height: 16px; min-width: 16px;" class="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"></path></svg>
              <span>${props.guaranteeText}</span>
            </p>
          </div>
        </div>

      </div>
    </div>
  </section>

  <!-- 4. Social Proof & Trust Badges -->
  <section class="py-10 bg-slate-100/70 border-y border-slate-200">
    <div class="max-w-6xl mx-auto px-4 sm:px-6">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        <div class="p-4 bg-white rounded-2xl shadow-sm border border-slate-200/80">
          <div class="text-3xl font-black text-slate-900">10,000+</div>
          <div class="text-xs text-slate-500 font-medium mt-1">${props.isHebrew ? 'לקוחות מרוצים ברחבי העולם' : 'Happy Global Customers'}</div>
        </div>
        <div class="p-4 bg-white rounded-2xl shadow-sm border border-slate-200/80">
          <div class="text-3xl font-black text-amber-500">4.9 / 5.0</div>
          <div class="text-xs text-slate-500 font-medium mt-1">${props.isHebrew ? 'דירוג ממוצע מאומת' : 'Average Verified Rating'}</div>
        </div>
        <div class="p-4 bg-white rounded-2xl shadow-sm border border-slate-200/80">
          <div class="text-3xl font-black text-emerald-600">30 Days</div>
          <div class="text-xs text-slate-500 font-medium mt-1">${props.isHebrew ? 'החזר כספי מלא מובטח' : 'Money-Back Guarantee'}</div>
        </div>
        <div class="p-4 bg-white rounded-2xl shadow-sm border border-slate-200/80">
          <div class="text-3xl font-black text-indigo-600">Free</div>
          <div class="text-xs text-slate-500 font-medium mt-1">${props.isHebrew ? 'משלוח מהיר חינם עד הבית' : 'Express Tracked Shipping'}</div>
        </div>
      </div>
    </div>
  </section>

  <!-- 5. Before vs After / Pain vs Solution (Master Prompt Spec) -->
  <section class="py-16 px-4 sm:px-6 max-w-5xl mx-auto">
    <div class="text-center max-w-2xl mx-auto mb-12">
      <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
        ${props.isHebrew ? 'ההבדל בין להמשיך לסבול לבין הפתרון המושלם' : 'Why Traditional Alternatives Keep Failing You'}
      </h2>
      <p class="text-slate-600 mt-2 text-sm sm:text-base">
        ${props.isHebrew ? 'השוואה ישירה: מדוע אלפי אנשים עברו אל ' + props.brandName : 'Direct comparison: Why over 10,000+ people switched to ' + props.brandName}
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Pain / Traditional -->
      <div class="p-6 sm:p-8 rounded-3xl bg-red-50/60 border-2 border-red-200 space-y-4">
        <div class="flex items-center gap-2 text-red-700 font-black text-lg">
          <svg width="24" height="24" style="width: 24px; height: 24px; min-width: 24px;" class="w-6 h-6 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path></svg>
          <span>${props.isHebrew ? 'המוצרים הרגילים בשוק' : 'Traditional Alternatives'}</span>
        </div>
        <ul class="space-y-3">
          ${props.painPoints
            .map(
              (p: string) => `
            <li class="flex items-start gap-2.5 text-sm text-red-950 font-medium">
              <span class="text-red-500 font-bold shrink-0">✕</span>
              <span>${p}</span>
            </li>`
            )
            .join('')}
        </ul>
      </div>

      <!-- Solution / Our Brand -->
      <div class="p-6 sm:p-8 rounded-3xl bg-emerald-50/80 border-2 border-emerald-300 space-y-4 shadow-lg">
        <div class="flex items-center gap-2 text-emerald-800 font-black text-lg">
          <svg width="24" height="24" style="width: 24px; height: 24px; min-width: 24px;" class="w-6 h-6 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path></svg>
          <span>${props.brandName}</span>
        </div>
        <ul class="space-y-3">
          ${props.solutions
            .map(
              (s: string) => `
            <li class="flex items-start gap-2.5 text-sm text-emerald-950 font-medium">
              <span class="text-emerald-600 font-bold shrink-0">✓</span>
              <span>${s}</span>
            </li>`
            )
            .join('')}
        </ul>
      </div>
    </div>
  </section>

  <!-- 6. Features Grid -->
  <section class="py-14 bg-white border-y border-slate-200 px-4 sm:px-6">
    <div class="max-w-6xl mx-auto space-y-12">
      <div class="text-center max-w-2xl mx-auto">
        <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          ${props.isHebrew ? 'היתרונות המובילים שהופכים אותו לבלתי מנוצח' : 'Key Breakthrough Features'}
        </h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        ${props.benefits
          .map(
            (b: any) => `
          <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:shadow-md transition duration-200 space-y-3">
            <div class="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xl">
              ⚡
            </div>
            <h3 class="text-lg font-bold text-slate-900">${b.title}</h3>
            <p class="text-sm text-slate-600 leading-relaxed">${b.description}</p>
          </div>`
          )
          .join('')}
      </div>
    </div>
  </section>

  <!-- 7. FAQ Accordion (Master Prompt Spec) -->
  <section class="py-16 px-4 sm:px-6 max-w-3xl mx-auto space-y-8">
    <div class="text-center">
      <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
        ${props.isHebrew ? 'שאלות נפוצות ותשובות' : 'Frequently Asked Questions'}
      </h2>
    </div>

    <div class="space-y-3">
      ${props.faqs
        .map(
          (faq: any, idx: number) => `
        <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <button class="w-full py-4 px-6 text-left flex items-center justify-between font-bold text-slate-900 text-sm sm:text-base hover:bg-slate-50 transition" onclick="toggleFaq(${idx})">
            <span>${faq.question}</span>
            <span class="text-slate-400 font-mono text-xl" id="faq-icon-${idx}">+</span>
          </button>
          <div class="hidden px-6 pb-4 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100" id="faq-answer-${idx}">
            ${faq.answer}
          </div>
        </div>`
        )
        .join('')}
    </div>
  </section>

  <!-- 8. Guarantee Box (Master Prompt Spec) -->
  <section class="py-12 px-4 sm:px-6 max-w-4xl mx-auto">
    <div class="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white shadow-2xl text-center space-y-4 border border-indigo-500/20">
      <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-500/20 text-indigo-300 text-3xl font-black border border-indigo-400/30">
        🛡️
      </div>
      <h2 class="text-2xl sm:text-3xl font-black tracking-tight">
        ${props.isHebrew ? '30 ימי ניסיון ללא שום סיכון' : '100% Risk-Free 30-Day Money Back Guarantee'}
      </h2>
      <p class="text-slate-300 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
        ${props.guaranteeText}
      </p>
      <div class="pt-4">
        <a href="#buy" class="${primaryBtnColor} text-white font-extrabold text-base px-8 py-3.5 rounded-2xl inline-block shadow-lg hover:shadow-indigo-500/50 transition">
          ${props.ctaText}
        </a>
      </div>
    </div>
  </section>

  <!-- 9. Sticky Mobile Buy Bar -->
  <div class="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 sm:hidden z-50 flex items-center justify-between gap-3 shadow-2xl">
    <div>
      <div class="text-lg font-black text-slate-900">$${props.salePrice}</div>
      <div class="text-xs text-emerald-600 font-semibold">${props.isHebrew ? 'משלוח חינם' : 'Free Shipping'}</div>
    </div>
    <a href="#buy" class="${primaryBtnColor} text-white font-bold text-sm py-2.5 px-5 rounded-xl shadow-md">
      ${props.isHebrew ? 'הזמן עכשיו' : 'Claim Offer'}
    </a>
  </div>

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
      timerEl.innerText = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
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
