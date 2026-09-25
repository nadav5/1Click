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
  <title>${props.brandName.toUpperCase()} — ACME EDITORIAL ARCHITECTURE</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Heebo:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --color-ink-black: #000000;
      --color-gallery-white: #fefefe;
      --color-concrete-canvas: #e3e2e2;
      --color-ash-border: #c3c3c3;
      --color-steel-mute: #aeaaaa;
      --color-pewter-caption: #666666;
      --color-terracotta-alert: #9b1b01;
      --font-helvetica-neue: 'Helvetica Neue', 'Inter', 'Heebo', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    * {
      box-sizing: border-box;
      border-radius: 3px !important;
      box-shadow: none !important;
    }
    body {
      font-family: var(--font-helvetica-neue);
      background-color: #e3e2e2;
      color: #000000;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }
    .wordmark {
      font-size: clamp(48px, 9vw, 148px);
      line-height: 1.0;
      letter-spacing: -1.33px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .ghost-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #000000;
      background: #fefefe;
      color: #000000;
      padding: 9px 18px;
      font-size: 13px;
      font-weight: 500;
      letter-spacing: 0.015em;
      text-transform: uppercase;
      cursor: pointer;
      text-decoration: none;
      transition: none;
    }
    .ghost-btn:hover {
      background: #000000;
      color: #fefefe;
    }
    .ghost-btn-dark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #000000;
      background: #000000;
      color: #fefefe;
      padding: 14px 24px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      cursor: pointer;
      text-decoration: none;
      transition: none;
      width: 100%;
    }
    .ghost-btn-dark:hover {
      background: #fefefe;
      color: #000000;
    }
    img {
      max-width: 100%;
      height: auto;
      display: block;
    }
    svg {
      display: inline-block;
      vertical-align: middle;
      max-width: 100%;
    }
  </style>
</head>
<body class="bg-[#e3e2e2] text-[#000000] pb-24">

  <!-- Top Announcement Bar (Achromatic Editorial) -->
  <div class="bg-[#000000] text-[#fefefe] text-[11px] uppercase tracking-[0.02em] font-medium py-2.5 px-4 text-center border-b border-[#000000] flex items-center justify-center gap-3">
    <span>${props.isHebrew ? 'מהדורת השקה מוגבלת: 50% הנחה + משלוח מהיר חינם' : 'LIMITED EDITION RELEASE: 50% OFF + EXPRESS TRACKED DISPATCH'}</span>
    <span class="border border-[#fefefe] px-2 py-0.5 font-mono text-[10px]" id="countdown-timer">14:59</span>
  </div>

  <!-- Sticky Top Navigation Bar -->
  <header class="sticky top-0 z-40 bg-[#e3e2e2] border-b border-[#c3c3c3]">
    <div class="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
      <div class="flex items-center gap-6 text-[12px] uppercase font-medium tracking-[0.015em] text-[#000000]">
        <a href="#shop" class="hover:underline">SHOP</a>
        <a href="#range" class="hover:underline">RANGE [04]</a>
        <a href="#editorial" class="hover:underline hidden sm:inline">MONOGRAPH</a>
        <a href="#faq" class="hover:underline hidden sm:inline">FAQ</a>
      </div>

      <div class="flex items-center gap-4 text-[12px] uppercase font-medium tracking-[0.015em] text-[#000000]">
        <span class="hidden md:inline text-[#666666]">SSL 256-BIT [VERIFIED]</span>
        <a href="#buy" class="ghost-btn">
          ${props.isHebrew ? 'הזמן עכשיו →' : 'ACQUIRE →'}
        </a>
      </div>
    </div>
  </header>

  <!-- 1. Hero Section with 148px Wordmark -->
  <section class="max-w-[1440px] mx-auto px-4 sm:px-8 pt-10 pb-16" id="shop">
    
    <!-- Massive 148px Headline Wordmark -->
    <div class="border-b border-[#000000] pb-4 mb-8">
      <div class="text-[11px] uppercase tracking-[0.02em] font-medium text-[#666666] mb-1">
        GALLERY CATALOGUE / ${props.brandName.toUpperCase()}
      </div>
      <h1 class="wordmark text-[#000000] select-none">
        ${props.brandName}
      </h1>
    </div>

    <!-- Editorial 2-Column Stage -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      <!-- Left: Product Photography Canvas (Gallery White) -->
      <div class="lg:col-span-7 space-y-3">
        <div class="bg-[#fefefe] border border-[#000000] p-6 sm:p-10 aspect-square flex items-center justify-center relative overflow-hidden" style="border-radius: 3px;">
          <img src="${props.heroImage}" alt="${props.brandName}" class="w-full h-full object-contain" id="main-hero-img" />
          <div class="absolute top-4 left-4 border border-[#000000] bg-[#fefefe] text-[#000000] text-[11px] font-bold uppercase tracking-[0.02em] px-2.5 py-1">
            EDITION [50% OFF]
          </div>
          <div class="absolute bottom-4 right-4 text-[11px] uppercase font-mono tracking-[0.015em] text-[#666666] bg-[#fefefe] border border-[#c3c3c3] px-2.5 py-1">
            RATING: ${props.rating} / 5.0 [${props.reviewsCount}]
          </div>
        </div>

        {/* Photography Thumbs Grid */}
        <div class="grid grid-cols-3 gap-[3px] bg-[#000000] border border-[#000000]" style="border-radius: 3px;">
          <div class="bg-[#fefefe] p-2 cursor-pointer hover:bg-[#e3e2e2] transition-none" onclick="document.getElementById('main-hero-img').src='${props.heroImage}'">
            <img src="${props.heroImage}" class="h-20 w-full object-contain" />
          </div>
          <div class="bg-[#fefefe] p-2 cursor-pointer hover:bg-[#e3e2e2] transition-none" onclick="document.getElementById('main-hero-img').src='${props.lifestyleImage}'">
            <img src="${props.lifestyleImage}" class="h-20 w-full object-contain" />
          </div>
          <div class="bg-[#fefefe] p-2 cursor-pointer hover:bg-[#e3e2e2] transition-none" onclick="document.getElementById('main-hero-img').src='${props.beforeAfterImage}'">
            <img src="${props.beforeAfterImage}" class="h-20 w-full object-contain" />
          </div>
        </div>
      </div>

      <!-- Right: Editorial Order Card -->
      <div class="lg:col-span-5 bg-[#fefefe] border border-[#000000] p-6 sm:p-8 space-y-6" style="border-radius: 3px;">
        <div>
          <span class="text-[11px] uppercase font-bold tracking-[0.02em] text-[#666666] block mb-1">
            ${props.tagline.toUpperCase()}
          </span>
          <h2 class="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.015em] text-[#000000] leading-tight">
            ${props.heroHeadline}
          </h2>
          <p class="text-[14px] text-[#666666] leading-[1.43] mt-3">
            ${props.heroSubheadline}
          </p>
        </div>

        <!-- Pricing Block -->
        <div class="border-t border-b border-[#000000] py-4 my-4 flex items-baseline justify-between">
          <div>
            <span class="text-[11px] uppercase font-mono text-[#aeaaaa] block">DIRECT PRICE</span>
            <span class="text-3xl font-bold text-[#000000] tracking-[-0.02em]">$${props.salePrice}</span>
            <span class="text-sm text-[#aeaaaa] line-through ml-2 font-mono">$${props.originalPrice}</span>
          </div>
          <div class="text-right">
            <span class="text-[11px] uppercase font-bold text-[#000000] border border-[#000000] px-2 py-1 bg-[#e3e2e2]">
              SAVE $${(props.originalPrice - props.salePrice).toFixed(2)}
            </span>
          </div>
        </div>

        <!-- Feature Points -->
        <div class="space-y-2.5">
          <span class="text-[11px] uppercase font-bold tracking-[0.02em] text-[#000000] block">
            SPECIFICATION OVERVIEW
          </span>
          <ul class="space-y-2 border-t border-[#c3c3c3] pt-2">
            ${props.marketingHooks
              .map(
                (hook: string) => `
              <li class="flex items-start gap-2 text-[13px] text-[#000000] leading-snug">
                <span class="text-[#000000] font-bold">→</span>
                <span>${hook}</span>
              </li>`
              )
              .join('')}
          </ul>
        </div>

        <!-- Order Button -->
        <div id="buy" class="pt-4 border-t border-[#000000] space-y-3">
          <button class="ghost-btn-dark">
            ${props.ctaText.toUpperCase()} →
          </button>
          <div class="text-[11px] uppercase font-medium tracking-[0.015em] text-[#666666] text-center">
            ${props.guaranteeText.toUpperCase()}
          </div>
        </div>

      </div>

    </div>
  </section>

  <!-- 2. Product Range Grid (4-Column with 3px Gaps wrapped in 1px Black Border) -->
  <section class="max-w-[1440px] mx-auto px-4 sm:px-8 py-12" id="range">
    <div class="border-b border-[#000000] pb-4 mb-6 flex items-baseline justify-between">
      <h3 class="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.015em] text-[#000000]">
        PRODUCT RANGE [04]
      </h3>
      <span class="text-[12px] uppercase font-medium tracking-[0.015em] text-[#666666]">
        ISOLATION ARCHIVE
      </span>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[3px] bg-[#000000] border border-[#000000]" style="border-radius: 3px;">
      
      <!-- Tile 1 -->
      <div class="bg-[#fefefe] p-6 flex flex-col justify-between aspect-[3/4]">
        <div>
          <span class="text-[11px] uppercase font-mono text-[#aeaaaa]">01 / PRIMARY</span>
          <h4 class="text-[13px] font-bold uppercase text-[#000000] mt-1">${props.brandName} ORIGINAL</h4>
          <span class="text-[12px] text-[#666666] font-mono">$${props.salePrice}</span>
        </div>
        <div class="py-6 flex items-center justify-center">
          <img src="${props.heroImage}" class="max-h-48 object-contain" />
        </div>
        <a href="#buy" class="text-[11px] uppercase font-bold text-[#000000] tracking-[0.015em]">
          SELECT VARIANT →
        </a>
      </div>

      <!-- Tile 2 -->
      <div class="bg-[#fefefe] p-6 flex flex-col justify-between aspect-[3/4]">
        <div>
          <span class="text-[11px] uppercase font-mono text-[#aeaaaa]">02 / LIFESTYLE</span>
          <h4 class="text-[13px] font-bold uppercase text-[#000000] mt-1">${props.brandName} IN-SITU</h4>
          <span class="text-[12px] text-[#666666] font-mono">EDITION SCENE</span>
        </div>
        <div class="py-6 flex items-center justify-center">
          <img src="${props.lifestyleImage}" class="max-h-48 object-contain" />
        </div>
        <a href="#buy" class="text-[11px] uppercase font-bold text-[#000000] tracking-[0.015em]">
          EXPLORE CONTEXT →
        </a>
      </div>

      <!-- Tile 3 -->
      <div class="bg-[#fefefe] p-6 flex flex-col justify-between aspect-[3/4]">
        <div>
          <span class="text-[11px] uppercase font-mono text-[#aeaaaa]">03 / COMPARISON</span>
          <h4 class="text-[13px] font-bold uppercase text-[#000000] mt-1">BEFORE / AFTER</h4>
          <span class="text-[12px] text-[#666666] font-mono">PROVEN METRICS</span>
        </div>
        <div class="py-6 flex items-center justify-center">
          <img src="${props.beforeAfterImage}" class="max-h-48 object-contain" />
        </div>
        <a href="#buy" class="text-[11px] uppercase font-bold text-[#000000] tracking-[0.015em]">
          VIEW DETAILS →
        </a>
      </div>

      <!-- Tile 4: Technical Sheet -->
      <div class="bg-[#fefefe] p-6 flex flex-col justify-between aspect-[3/4]">
        <div>
          <span class="text-[11px] uppercase font-mono text-[#aeaaaa]">04 / SPECIFICATION</span>
          <h4 class="text-[13px] font-bold uppercase text-[#000000] mt-1">MATERIAL STANDARDS</h4>
          <span class="text-[12px] text-[#666666] font-mono">LAB CERTIFIED</span>
        </div>
        <div class="py-4 space-y-2 text-[11px] font-mono uppercase text-[#000000]">
          <div class="border-b border-[#c3c3c3] pb-1 flex justify-between">
            <span class="text-[#aeaaaa]">TOLERANCE:</span>
            <span>0.02MM</span>
          </div>
          <div class="border-b border-[#c3c3c3] pb-1 flex justify-between">
            <span class="text-[#aeaaaa]">WARRANTY:</span>
            <span>12 MONTHS</span>
          </div>
          <div class="border-b border-[#c3c3c3] pb-1 flex justify-between">
            <span class="text-[#aeaaaa]">DISPATCH:</span>
            <span>IMMEDIATE</span>
          </div>
        </div>
        <a href="#buy" class="text-[11px] uppercase font-bold text-[#000000] tracking-[0.015em]">
          ACQUIRE EDITION →
        </a>
      </div>

    </div>
  </section>

  <!-- 3. Editorial Monograph: Before & After (Direct-Response Restraint) -->
  <section class="max-w-[1440px] mx-auto px-4 sm:px-8 py-12" id="editorial">
    <div class="border-b border-[#000000] pb-4 mb-8">
      <span class="text-[11px] uppercase tracking-[0.02em] font-medium text-[#666666] block mb-1">
        COMPARATIVE AUDIT
      </span>
      <h3 class="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.015em] text-[#000000]">
        CONVENTIONAL ALTERNATIVES VS ${props.brandName.toUpperCase()}
      </h3>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-[3px] bg-[#000000] border border-[#000000]" style="border-radius: 3px;">
      
      <!-- Conventional -->
      <div class="bg-[#fefefe] p-6 sm:p-10 space-y-4">
        <div class="flex items-center justify-between border-b border-[#c3c3c3] pb-3 text-[#9b1b01]">
          <span class="text-[13px] font-bold uppercase tracking-[0.015em]">CONVENTIONAL MARKET ALTERNATIVES</span>
          <span class="text-[11px] font-mono border border-[#9b1b01] px-2 py-0.5">SUB-OPTIMAL</span>
        </div>
        <ul class="space-y-3 pt-2">
          ${props.painPoints
            .map(
              (p: string) => `
            <li class="flex items-start gap-2.5 text-[13px] text-[#666666] leading-relaxed">
              <span class="text-[#9b1b01] font-bold shrink-0">✕</span>
              <span>${p}</span>
            </li>`
            )
            .join('')}
        </ul>
      </div>

      <!-- Acme Specification -->
      <div class="bg-[#fefefe] p-6 sm:p-10 space-y-4">
        <div class="flex items-center justify-between border-b border-[#000000] pb-3 text-[#000000]">
          <span class="text-[13px] font-bold uppercase tracking-[0.015em]">${props.brandName.toUpperCase()} ARCHITECTURE</span>
          <span class="text-[11px] font-mono border border-[#000000] px-2 py-0.5 bg-[#000000] text-[#fefefe]">SUPERIOR</span>
        </div>
        <ul class="space-y-3 pt-2">
          ${props.solutions
            .map(
              (s: string) => `
            <li class="flex items-start gap-2.5 text-[13px] text-[#000000] leading-relaxed font-medium">
              <span class="text-[#000000] font-bold shrink-0">✓</span>
              <span>${s}</span>
            </li>`
            )
            .join('')}
        </ul>
      </div>

    </div>
  </section>

  <!-- 4. Key Benefits & Feature Attributes -->
  <section class="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
    <div class="border-b border-[#000000] pb-4 mb-6">
      <h3 class="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.015em] text-[#000000]">
        TECHNICAL SPECIFICATIONS & HIGHLIGHTS
      </h3>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      ${props.benefits
        .map(
          (b: any, idx: number) => `
        <div class="bg-[#fefefe] border border-[#c3c3c3] p-6 space-y-3" style="border-radius: 3px;">
          <div class="text-[11px] font-mono text-[#aeaaaa] border-b border-[#c3c3c3] pb-2 flex justify-between">
            <span>ATTRIBUTE [0${idx + 1}]</span>
            <span>VERIFIED</span>
          </div>
          <h4 class="text-[14px] font-bold uppercase tracking-[-0.01em] text-[#000000]">${b.title}</h4>
          <p class="text-[13px] text-[#666666] leading-[1.43]">${b.description}</p>
        </div>`
        )
        .join('')}
    </div>
  </section>

  <!-- 5. Editorial FAQ Accordion -->
  <section class="max-w-[1440px] mx-auto px-4 sm:px-8 py-12" id="faq">
    <div class="border-b border-[#000000] pb-4 mb-6 flex items-baseline justify-between">
      <h3 class="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.015em] text-[#000000]">
        FREQUENTLY ASKED QUESTIONS [04]
      </h3>
      <span class="text-[12px] uppercase font-medium tracking-[0.015em] text-[#666666]">
        CLEAR DISCLOSURES
      </span>
    </div>

    <div class="space-y-[3px] bg-[#000000] border border-[#000000]" style="border-radius: 3px;">
      ${props.faqs
        .map(
          (faq: any, idx: number) => `
        <div class="bg-[#fefefe] overflow-hidden">
          <button class="w-full py-4 px-6 text-left flex items-center justify-between text-[13px] font-bold uppercase tracking-[0.015em] text-[#000000] hover:bg-[#e3e2e2] transition-none" onclick="toggleFaq(${idx})">
            <span>${faq.question}</span>
            <span class="font-mono text-base ml-4" id="faq-icon-${idx}">+</span>
          </button>
          <div class="hidden px-6 pb-4 pt-1 text-[13px] text-[#666666] leading-[1.43] border-t border-[#c3c3c3]" id="faq-answer-${idx}">
            ${faq.answer}
          </div>
        </div>`
        )
        .join('')}
    </div>
  </section>

  <!-- 6. Guarantee Monograph -->
  <section class="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
    <div class="bg-[#fefefe] border border-[#000000] p-8 sm:p-12 text-center space-y-4" style="border-radius: 3px;">
      <span class="text-[11px] uppercase font-mono tracking-[0.02em] text-[#666666] block">
        ACME NEW ZEALAND ARCHITECTURAL WARRANTY
      </span>
      <h3 class="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.015em] text-[#000000]">
        30-DAY RISK-FREE EVALUATION [100% REFUND]
      </h3>
      <p class="text-[14px] text-[#666666] max-w-2xl mx-auto leading-[1.43]">
        ${props.guaranteeText}
      </p>
      <div class="pt-4">
        <a href="#buy" class="ghost-btn-dark inline-block max-w-md mx-auto">
          ${props.ctaText.toUpperCase()} →
        </a>
      </div>
    </div>
  </section>

  <!-- 7. Sticky Mobile Bar -->
  <div class="fixed bottom-0 inset-x-0 bg-[#e3e2e2] border-t border-[#000000] p-3 sm:hidden z-50 flex items-center justify-between gap-3">
    <div>
      <div class="text-[14px] font-bold uppercase text-[#000000] font-mono">$${props.salePrice}</div>
      <div class="text-[10px] uppercase text-[#666666] tracking-[0.015em]">FREE DISPATCH</div>
    </div>
    <a href="#buy" class="ghost-btn text-xs py-2 px-4">
      ACQUIRE →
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
