# Dropship AI Studio — פלטפורמת איקומרס מלאה לחנויות דרופשיפינג (Shopify-Style Platform)

פלטפורמת SaaS מתקדמת מבוססת Event-Driven Microservices המאפשרת לדרופשיפרים לבנות חנות איקומרס רב-מוצרית מלאה, לייבא מוצרים באופן רציף מאליאקספרס לפי קטגוריות, לבחור סגנונות עיצוב יוקרתיים בהשראת Refero Design (שאינם לבן פשוט), ולקבל קישור ישיר חי לחנות מוכנה למכירה עם עגלת קניות נשלפת ותהליך צ'קאאוט מלא.

---

## 🌟 יכולות המערכת המרכזיות (Key Features)

1. **חנות שופיפיי מלאה ורב-מוצרית (Multi-Product Shopify Storefront)**:
   - **דף בית יוקרתי ועשיר**: טקסטורות עדינות, הילות תאורה, הירו באנר מרשים, ועמודי תווך לאמון (משלוח מהיר, 30 ימי ניסיון, תשלום מאובטח).
   - **סרגל קטגוריות אינטראקטיבי**: סינון מיידי של מוצרים (אלקטרוניקה, בית, אופנה, טיפוח ועוד).
   - **עמוד מוצר מלא (Product Detail Modal / Page)**: גלריית תמונות מתחלפת, מבצעי כמות ובאנדלים ("קנה 2 קבל 15% הנחה"), מפרט טכני, ושאלות נפוצות (FAQs).
   - **עגלת קניות נשלפת (Slide-Over Cart Drawer)**: מד התקדמות אינטראקטיבי למשלוח חינם מעל ₪199, עדכון כמויות, ומעבר לתשלום.
   - **צ'קאאוט ב-3 שלבים**: סימולציית תשלום מקצועית באשראי, Bit או Apple Pay עם הפקת אישור הזמנה ומספר מעקב.

2. **גלריית עיצוב בהשראת Refero Design Showcase**:
   - 👑 **Luxury Editorial**: יוקרה שקטה, אבן שמפניה חמימה (`#FAF7F2`), כותרות סריף אדיטוריאליות, נגיעות ברונזה וזהב.
   - ⚡ **Modern Minimalist**: מינימליזם טכנולוגי, צפחה ערפילית (`#F4F5F7`), זכוכית שקופה וכחול ספיר אפל (`#0071E3`).
   - 💥 **Neo-Brutalist**: קווי מתאר שחורים בולטים (2px black), צלליות אופסט טקטיליות, צהוב ניאון זרחני ומדבקות דחיפות.
   - 🌌 **Dark Luxe Midnight**: שחור אובסידיאן עמוק (`#0B0F17`), כרטיסי זכוכית כהים, והדגשות אמרלד/ציאן זוהרות.

3. **ייבוא מוצרים רציף מאליאקספרס (Continuous Product Importer)**:
   - הדבקת קישור מאליאקספרס בכל רגע מדשבורד המוכר.
   - בחירת קטגוריה וקביעת מקדם רווח (Markup Multiplier).
   - סריקה ועיבוד תמונות אוטומטיים + קופירייטינג שיווקי בעברית ו-FAQs מובנים.
   - הזרקה מיידית לקטלוג החנות החיה.

4. **קישור חי ומוכן לשיתוף (Shareable Live Store)**:
   - קישור קבוע וממותג: `http://localhost:5000/store/:slug` או דרך הפרוקסי בדשבורד.
   - כפתור העתקה מהירה בלחיצה אחת לפרסום בטיקטוק, מודעות מטא, אינסטגרם או וואטסאפ.

---

## 🚀 הפעלה בלחיצה אחת (One-Click Launch)

להרמת כל המערכת (תשתית Docker, בסיס נתונים, Kafka, API Gateway ודשבורד הלקוח) בלחיצה אחת:

### Windows Explorer:
לחץ דאבל-קליק על הקובץ **`start.bat`** בתיקיית הפרויקט הראשית.

### PowerShell:
```powershell
.\start.ps1
```

הסקריפט ירים אוטומטית:
1. מכולות Docker: MongoDB (פורט 27017), Kafka (פורט 9092), Zookeeper (פורט 2181).
2. API Gateway: `http://localhost:5000`
3. Pipeline Worker: סוכני ה-AI והסריקה.
4. דשבורד React: `http://localhost:5173`
5. ויפתח אוטומטית את הדפדפן לעבודה מיידית!

לכיבוי כל המערכת והמכולות:
לחץ דאבל-קליק על **`stop.bat`** או הרץ `.\stop.ps1`.

---

## 🧪 בדיקות מערכת אוטומטיות (Verification & Tests)

כל רכיבי המערכת מכוסים בבדיקות יחידה ואינטגרציה מלאות:

```bash
# בדיקות API Gateway, חנויות שופיפיי וסגנונות Refero (40 בדיקות שעוברות ב-100%):
cd services/api-gateway
npm test

# בדיקות Pipeline Worker (סריקה, קופירייטינג, תמונות, UI - 20 בדיקות שעוברות ב-100%):
cd services/pipeline-worker
npm test

# בניית ה-Frontend:
cd client
npm run build
```

---

## 📦 מבנה הפרויקט (Project Structure)

```
createWeb/
├── client/                     # דשבורד המוכר (React 19 + Vite + Tailwind + Lucide)
│   ├── src/components/
│   │   ├── LiveStoreBar.tsx            # סרגל חנות, קישור ישיר ובורר מכשירים
│   │   ├── ThemeGallery.tsx            # גלריית 4 סגנונות Refero
│   │   ├── ProductCatalogManager.tsx   # ניהול קטלוג מוצרים
│   │   ├── ShopifyStorePreview.tsx     # תצוגה מקדימה חיה של חנות המכירה
│   │   └── AddProductModal.tsx         # מודאל ייבוא מוצר מאליאקספרס
├── services/
│   ├── api-gateway/            # Express + TypeScript API Gateway
│   │   ├── src/models/store.model.ts               # מודל חנות שופיפיי
│   │   ├── src/services/store-manager.service.ts   # ניהול חנויות וייבוא מאליאקספרס
│   │   ├── src/services/storefront-renderer.service.ts # מנוע רינדור חנות חיה ב-4 סגנונות
│   │   └── src/test/verify-prd.ts                  # חבילת בדיקות מורחבת (40/40 עוברות)
│   └── pipeline-worker/        # Event-driven AI pipeline worker microservices
│       ├── src/services/scraper.service.ts         # סורק אליאקספרס חכם
│       ├── src/services/copywriter.service.ts      # מנוע קופירייטינג בעברית
│       ├── src/services/image-studio.service.ts    # עיבוד תמונות ואופטימיזציה
│       └── src/services/ui-builder.service.ts      # מחולל קוד UI
├── docker-compose.yml          # Kafka, Zookeeper, MongoDB
├── start.bat                   # סקריפט הרמה מלא בלחיצה אחת
└── stop.bat                    # סקריפט כיבוי מלא
```
