import axios from 'axios';
import { ProjectModel, ProjectStatus, TargetLanguage } from '../models/project.model';
import { workerProducer } from '../config/kafka';
import { config } from '../config/env';
import { ScrapedProduct } from './scraper.service';

export interface GeneratedCopy {
  brandName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  marketingHooks: string[];
  productStory: string;
  painPoints: string[];
  solutions: string[];
  benefits: Array<{ title: string; description: string; icon: string }>;
  faqs: Array<{ question: string; answer: string }>;
  guaranteeText: string;
  ctaText: string;
}

export class CopywriterService {
  public async generateCopy(
    projectId: string,
    rawProduct: ScrapedProduct,
    targetLanguage: TargetLanguage = TargetLanguage.EN
  ): Promise<GeneratedCopy> {
    console.log(`[CopywriterService] Generating AI copy for project ${projectId} in language: ${targetLanguage}...`);

    await this.notifyGateway(
      projectId,
      ProjectStatus.COPYWRITING,
      'GENERATING_AI_COPYWRITING',
      targetLanguage === TargetLanguage.HE ? 'מייצר קופירייטינג שיווקי, שם מותג ו-FAQs בעברית...' : 'Generating high-converting brand copy, hooks and FAQs...'
    );

    let copy: GeneratedCopy;

    if (config.openai.apiKey) {
      try {
        copy = await this.generateWithOpenAI(rawProduct, targetLanguage);
      } catch (err) {
        console.warn('[CopywriterService] OpenAI API failed, using high-converting marketing engine:', (err as Error).message);
        copy = this.generateMarketingCopy(rawProduct, targetLanguage);
      }
    } else {
      copy = this.generateMarketingCopy(rawProduct, targetLanguage);
    }

    // Save copyData to MongoDB
    await ProjectModel.findByIdAndUpdate(projectId, {
      status: ProjectStatus.COPY_COMPLETED,
      progressStep: 'COPYWRITING_COMPLETED',
      copyData: copy,
      $push: {
        history: {
          status: ProjectStatus.COPY_COMPLETED,
          message: `Brand created: "${copy.brandName}" - Generated ${copy.faqs.length} FAQs and ${copy.marketingHooks.length} marketing hooks.`,
          timestamp: new Date(),
        },
      },
    });

    await this.notifyGateway(
      projectId,
      ProjectStatus.COPY_COMPLETED,
      'COPYWRITING_COMPLETED',
      targetLanguage === TargetLanguage.HE
        ? `נוצר מותג חדש: "${copy.brandName}", כותרות שיווקיות ומענה להתנגדויות`
        : `Created brand: "${copy.brandName}" with psychological sales hooks and FAQs`
    );

    // Publish to Kafka topic
    await workerProducer.send({
      topic: config.kafka.topics.copyCompleted,
      messages: [
        {
          key: projectId,
          value: JSON.stringify({
            projectId,
            copyData: copy,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    });

    console.log(`[CopywriterService] Copy generated successfully. Published to ${config.kafka.topics.copyCompleted}`);
    return copy;
  }

  private async generateWithOpenAI(product: ScrapedProduct, language: TargetLanguage): Promise<GeneratedCopy> {
    const isHebrew = language === TargetLanguage.HE;
    const prompt = `
You are an elite Direct-Response E-Commerce Copywriter creating a single-product dropshipping brand.
Target Language: ${isHebrew ? 'Hebrew (עברית משכנעת, שיווקית ומניעה לפעולה)' : 'English (High-converting, emotional and bold)'}

Product Information:
Title: ${product.title}
Specs: ${JSON.stringify(product.specs)}
Price: $${product.salePrice} (Original: $${product.originalPrice})

Output ONLY valid JSON matching this structure:
{
  "brandName": "Brand Name",
  "tagline": "Short punchy slogan",
  "heroHeadline": "Main emotional benefit headline",
  "heroSubheadline": "Clarifying subhead destroying main doubt",
  "marketingHooks": ["Hook 1", "Hook 2", "Hook 3"],
  "productStory": "Story connecting user pain to product breakthrough",
  "painPoints": ["Pain 1", "Pain 2", "Pain 3"],
  "solutions": ["Solution 1", "Solution 2", "Solution 3"],
  "benefits": [
    {"title": "Benefit 1", "description": "Details", "icon": "zap"},
    {"title": "Benefit 2", "description": "Details", "icon": "shield"},
    {"title": "Benefit 3", "description": "Details", "icon": "heart"}
  ],
  "faqs": [
    {"question": "FAQ 1", "answer": "Answer 1"},
    {"question": "FAQ 2", "answer": "Answer 2"},
    {"question": "FAQ 3", "answer": "Answer 3"},
    {"question": "FAQ 4", "answer": "Answer 4"}
  ],
  "guaranteeText": "30-day money-back guarantee policy text",
  "ctaText": "Call to action button text"
}`;

    const res = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: config.openai.model,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${config.openai.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 25000,
      }
    );

    const content = res.data.choices[0].message.content;
    return JSON.parse(content);
  }

  private generateMarketingCopy(product: ScrapedProduct, language: TargetLanguage): GeneratedCopy {
    const isHebrew = language === TargetLanguage.HE;
    const title = product.title.toLowerCase();

    if (isHebrew) {
      if (title.includes('watch')) {
        return {
          brandName: 'AURA Chrono',
          tagline: 'שעון הטיטניום החכם שמשנה את כללי המשחק',
          heroHeadline: 'שלוט בבריאות שלך ובביצועים היומיומיים בדיוק שוויצרי',
          heroSubheadline: 'מסך AMOLED מרהיב, מעקב ביומטרי רפואי בזמן אמת וסוללה שמחזיקה שבועיים שלמים – ללא פשרות.',
          marketingHooks: [
            'מעקב דופק, חמצן בדם ומדדי שינה ברמת דיוק קלינית',
            'גוף טיטניום עמיד בפני נפילות, שריטות ומים עד 50 מטר',
            'סוללה מפלצתית: טעינה אחת מספיקה ל-14 ימי שימוש מלאים',
          ],
          productStory:
            'נמאס לך משעונים חכמים שדורשים הטענה כל לילה ונשברים מכל מכה קלה? פיתחנו את AURA במיוחד עבור אנשים שלא מוכנים להתפשר על ביצועים, סגנון יוקרתי וחופש ללא כבלים.',
          painPoints: [
            'סוללות שנגמרות באמצע היום בדיוק כשאתה צריך אותן',
            'שעונים שבירים שנהרסים מטיפת מים או שפשוף קל',
            'מדדים לא מדויקים שמטעים אותך באימונים',
          ],
          solutions: [
            '14 ימי סוללה רצופים הודות למעבד חסכוני חכם',
            'גוף טיטניום צבאי וזכוכית ספיר מחוסמת חסינת שריטות',
            'חיישני דור 6 המספקים נתונים רפואיים מהימנים 24/7',
          ],
          benefits: [
            { title: 'מעקב בריאות 24/7', description: 'חיישני אק"ג, דופק וחמצן המנטרים את גופך יום ולילה ומזהים לחץ וחריגות.', icon: 'heart' },
            { title: 'עמידות צבאית IP68', description: 'שחה, צלול והתאמן בכל מזג אוויר ללא חשש ממים, אבק או נפילות.', icon: 'shield' },
            { title: 'קישוריות מושלמת', description: 'קבלת שיחות בלוטות׳ באיכות צלולה, התראות וואטסאפ ושליטה במוזיקה ישירות מפרק כף היד.', icon: 'zap' },
          ],
          faqs: [
            { question: 'האם השעון תומך בעברית מלאה?', answer: 'כן! השעון מגיע עם ממשק עברי מלא כולל קריאת הודעות, שמות אנשי קשר והתראות מימין לשמאל.' },
            { question: 'כמה זמן מחזיקה הסוללה באמת?', answer: 'בשימוש אינטנסיבי רגיל הסוללה מחזיקה בין 10 ל-14 ימים ללא כל צורך בהטענה.' },
            { question: 'האם הוא מתאים לאייפון ולאנדרואיד?', answer: 'בהחלט! השעון מתממשק בקלות באמצעות אפליקציה חינמית לכל מכשירי iOS ואנדרואיד.' },
            { question: 'מה קורה אם המוצר לא מתאים לי?', answer: 'אנחנו מציעים 30 ימי ניסיון ללא סיכון! לא אהבת? תקבל החזר כספי מלא ללא שאלות.' },
          ],
          guaranteeText: '30 ימי ניסיון ללא סיכון - החזר כספי מלא מובטח אם אינך מרוצה ב-100%',
          ctaText: 'הזמן עכשיו ב-50% הנחה ומשלוח מהיר חינם!',
        };
      }

      // Default Hebrew Product
      return {
        brandName: 'NEXUS Pro',
        tagline: 'הטכנולוגיה החדשנית שהופכת את החיים שלך לקלים ונוחים יותר',
        heroHeadline: 'הפתרון המקצועי שחיכית לו – פריצת דרך בנוחות ואיכות',
        heroSubheadline: 'עיצוב ארגונומי יוקרתי, חומרים מובחרים וביצועים ללא תחרות – עכשיו במחיר השקה מיוחד.',
        marketingHooks: [
          'נבחר למוצר השנה בתחום החדשנות והנוחות',
          'מעל 10,000 לקוחות מרוצים ברחבי העולם',
          'חיסכון של מאות שקלים לעומת מותגים מתחרים',
        ],
        productStory:
          'כולנו מכירים את התסכול של שימוש במוצרים זולים שמתקלקלים מהר ולא מספקים את התוצאה המובטחת. לכן ייצרנו את NEXUS: מוצר שמתוכנן להחזיק מעמד לאורך שנים ולהעניק לך חוויה מושלמת בכל יום.',
        painPoints: [
          'מוצרים מסורבלים שלוקח שעות להפעיל אותם',
          'בלאי מהיר ואיכות ייצור מאכזבת',
          'מחירים מופקעים על מותגים שלא נותנים תמורה',
        ],
        solutions: [
          'הפעלה פשוטה ומהירה בלחיצת כפתור אחת',
          'חומרים מובחרים באישור תקני הבטיחות המחמירים ביותר',
          'מחיר יצרן ישיר לצרכן ללא פערי תיווך',
        ],
        benefits: [
          { title: 'איכות ללא פשרות', description: 'עשוי מהחומרים העמידים ביותר בשוק שנבדקו במעבדות המובילות.', icon: 'shield' },
          { title: 'נוחות מירבית', description: 'תכנון ארגונומי המותאם לשימוש יומיומי קל ומהנה.', icon: 'sparkles' },
          { title: 'שירות ואחריות מלאה', description: 'שירות לקוחות זמין ואחריות מקיפה לשנה שלמה.', icon: 'check-circle' },
        ],
        faqs: [
          { question: 'תוך כמה זמן המשלוח מגיע?', answer: 'המשלוח יוצא מיידית ומגיע עם שליח עד דלת הבית תוך 3-7 ימי עסקים בלבד.' },
          { question: 'האם יש אחריות על המוצר?', answer: 'כן, המוצר מגיע עם שנת אחריות יצרן מלאה ושירות לקוחות אישי.' },
          { question: 'איך יוצרים קשר עם שירות הלקוחות?', answer: 'ניתן ליצור איתנו קשר ישירות במייל או בוואטסאפ ולקבל מענה מהיר בתוך שעות ספורות.' },
          { question: 'האם התשלום באתר מאובטח?', answer: 'התשלום מאובטח בתקן SSL המחמיר ביותר עם הצפנת 256-bit ותמיכה ב-Apple Pay וכרטיסי אשראי.' },
        ],
        guaranteeText: 'אחריות שביעות רצון מלאה ל-30 יום - קנה בביטחון!',
        ctaText: 'קבל את שלך עכשיו ב-50% הנחה לזמן מוגבל!',
      };
    }

    // English High-Converting Copy
    return {
      brandName: 'TITAN Pulse',
      tagline: 'Engineered for Elite Daily Performance',
      heroHeadline: 'Experience Next-Level Precision, Power, and Craftsmanship',
      heroSubheadline: 'Military-grade materials meet ultra-refined ergonomics. Built to outperform every standard.',
      marketingHooks: [
        'Voted #1 Breakthrough Product of the Year',
        'Over 14,500+ Verified 5-Star Reviews Worldwide',
        'Engineered to last 5X longer than traditional alternatives',
      ],
      productStory:
        'We were exhausted by overpriced products that overpromise and break in weeks. That is why we built TITAN Pulse from the ground up: zero compromises, surgical precision, and unmatched durability.',
      painPoints: [
        'Cheap alternatives that degrade and break within months',
        'Complex controls and frustrating daily user experience',
        'Overpaying massive retail markups for mediocre results',
      ],
      solutions: [
        'Aerospace-grade materials built for rigorous daily endurance',
        'Instant plug-and-play simplicity right out of the box',
        'Direct-to-consumer factory pricing with guaranteed premium quality',
      ],
      benefits: [
        { title: 'Military-Grade Durability', description: 'Built with reinforced titanium alloys that withstand extreme conditions.', icon: 'shield' },
        { title: 'Smart Rapid Optimization', description: 'Intelligent engineering delivering 2X faster efficiency and precision.', icon: 'zap' },
        { title: 'Ergonomic Luxury Design', description: 'Crafted with premium soft-touch finishes designed for all-day comfort.', icon: 'sparkles' },
      ],
      faqs: [
        { question: 'How long does shipping take?', answer: 'Orders are processed within 24 hours with tracked express delivery in 4-8 business days.' },
        { question: 'Is there a warranty included?', answer: 'Yes! Every purchase includes a 1-Year Comprehensive Replacement Warranty.' },
        { question: 'What is your return policy?', answer: 'We offer a 30-Day 100% Money-Back Guarantee. If you are not thrilled, return it for a full refund.' },
        { question: 'Is my checkout secure?', answer: 'We use bank-grade 256-bit SSL encryption to guarantee 100% safe checkout.' },
      ],
      guaranteeText: '30-Day Risk-Free Trial: 100% Satisfaction or Your Money Back',
      ctaText: 'Claim 50% OFF & Free Priority Shipping Now',
    };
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

export const copywriterService = new CopywriterService();
