<div align="center">

<img src="./assets/hero-banner.svg" alt="PatternAI Banner" width="100%" />

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-15.1.7-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0.0-blue?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4.17-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.3.1-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-Vision_AI-F59E0B?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![Architecture](https://img.shields.io/badge/Architecture-Feature--Driven-14B8A6?style=for-the-badge)](./AGENTS.md)
[![License](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)](./LICENSE)

<br/>

### 🌟 المنظومة الهندسية الذكية لتوليد وتفصيل بترونات الخياطة بالذكاء الاصطناعي
**Next-Generation Parametric Tailoring CAD & Multimodal AI Vision Engine**

[استعراض الميزات](#-أبرز-المميزات-والإمكانيات) • [المعمارية البرمجية](#-معمارية-النظام-وتدفق-البيانات) • [الموديلات المدعومة](#-كتالوج-الموديلات-والبترونات-الهندسية) • [طريقة التشغيل](#-دليل-التثبيت-والتشغيل-السريع) • [معايير الكود](#-المعايير-الهندسية-وقواعد-الكود)

</div>

---

## 📖 نبذة عن المشروع (Overview)

**PatternAI** هو نظام متكامل ومبتكر مصمم لتمكين خياطي ومصممي الأزياء (ومصمم خصيصاً ليكون مريحاً وفائق السهولة للوالدة ومحترفي الخياطة) من تحويل صور الفساتين والملابس أو قياسات الزبائن إلى **بترونات خياطة هندسية دقيقة بمقياس رسم حقيقي 1:1** جاهزة للقص والطباعة الفورية على ورق A4 أو A0.

يجمع النظام بين قوة **خوارزميات الهندسة البارامترية (CAD Algorithms)** لتوزيع البنس وتوسيع القماش، وبين **الذكاء الاصطناعي البصري المتطور (Google Gemini Vision)** لتفكيك صور الأزياء واستخراج خطوط البترون، الياقات، وقصات الأكمام بضغطة زر واحدة.

---

<img src="./assets/features-metrics.svg" alt="PatternAI Key Metrics" width="100%" />

---

## ✨ أبرز المميزات والإمكانيات (Key Features)

### 👗 1. استوديو رسم البترونات التفاعلي (Interactive Pattern CAD Studio)
- **محرك كانفاس متطور:** رسم إحداثيات المتجهات (Vector SVG) مع دعم كامل للتقريب والتحريك التفاعلي (**Pan & Zoom** من 10% حتى 400%).
- **تحكم ديناميكي بسماح الخياطة (Seam Allowance):** تعديل هوامش الخياطة بدقة من 0.5 سم إلى 2.5 سم مع إظهار خطوط الخياطة والقص المنفصلة.
- **إرشادات هندسية كاملة:** خطوط اتجاه النسيج (**Grainlines**)، علامات التطابق والقص (**Notches**)، بنس الخصر والصدر (**Darts**)، وتسميات القطع.
- **تخصيص ثيمات الكانفاس (Themes):** 4 أنماط بصرية مريحة للعين (الورق الأبيض الكلاسيكي، الورق البني المقوى، المخطط الهندسي الأزرق Blueprint، والوضع الليلي الداكن Dark CAD).
- **أداة الملاحظات الهندسية (Annotations):** إمكانية تدوين ملاحظات الخياطة وتحديد نوع القماش على كل قطعة وحفظها مع المشروع.

### 👁️ 2. الرؤية الحاسوبية وتفكيك الموديلات بالذكاء الاصطناعي (AI Vision Decomposition)
- **تحليل متعدد الصور (Multi-Angle Analysis):** رفع حتى 3 صور لنفس التصميم (الأمام، الظهر، وتفاصيل القماش/التطريز).
- **استخراج الخصائص المنظمة (Structured Attributes Extraction):** تفكيك الموديل إلى نوع القصة، شكل الياقة، طول الأكمام، نسبة الاتساع، وتحديد ما إذا كان الفستان يحتاج لبنس صدر أو خصر.
- **شاشة المقارنة التفاعلية (Side-by-Side Review):** مقارنة بصرية جنباً إلى جنب بين صورة الموديل الأصلية وبين المعالم المستخرجة، مع إمكانية التعديل السريع قبل توليد البترون.

### 🖨️ 3. طابعة البترونات الذكية ومقسم صفحات A4 (Zero-Loss A4 PDF Tiler)
- **تقسيم صفحات A4 ذكي:** تكسير البترون الكبير إلى شبكة صفحات A4 مرتبة (A1, A2, B1, B2...) لسهولة الطباعة على أي طابعة منزلية وتجميعها.
- **معايرة الأبعاد الدقيقة (Scale Calibration):** يتضمن كل ملف مطبوع مربع اختبار دقيق **5×5 سم** للتأكد من عدم حدوث أي انكماش أو تمدد في الطباعة.
- **علامات المحاذاة والقص (Registration & Alignment Marks):** زوايا محاذاة في كل صفحة تضمن تطابق القطع بنسبة 100%.
- **تصدير بصيغ متعددة:** تصدير مباشر إلى PDF (صفحات A4 مقسمة أو ملف A0 كامل للبلتر) بالإضافة إلى تصدير كود SVG نقي.

### 📐 4. إدارة الزبائن والمانيكان التفاعلي (Interactive Mannequin & Clients)
- **مانيكان تفاعلي ذكي (Interactive SVG Mannequin):** يضيء مكان شريط القياس فور الوقوف على الحقل المطلوب (أكثر من 16 قياس بدني دقيق).
- **حفظ تلقائي محلي (Instant Autosave):** حفظ فوري لمسودات القياسات في `localStorage` لضمان عدم ضياع أي سنتيمتر عند انقطاع الاتصال أو تحديث الصفحة.
- **سجل الزبائن الشامل:** أرشيف كامل لبيانات الزبونة، تاريخ القياسات، نوع القماش المفضل، ونسبة التوسيع الهندسية (Ease Allowance).

### 🔄 5. التعلم والتكيّف المستمر (Continuous Learning & Adjustments Log)
- تسجيل كافة التعديلات التي يجريها الخياط على اقتراحات الـ AI لتطوير نماذج التوليد تلقائياً.
- سجل تفصيلي يوضح القيمة الأصلية، القيمة المعدلة، وسبب التعديل.

---

## 🏗️ معمارية النظام وتدفق البيانات (System Architecture)

تم بناء المشروع بالاعتماد على **معمارية الميزات المستقلة الصارمة (Strict Feature-Driven Architecture)** لضمان عزل المنطق البرمجي، وسهولة التوسع والصيانة.

<img src="./assets/system-architecture.svg" alt="PatternAI Architecture Diagram" width="100%" />

### 📁 الهيكل التنظيمي للمشروع (Project Directory Layout)

```bash
PatternAI/
├── assets/                       # الرسومات والشعارات المتجهة ومخططات الـ SVG
│   ├── hero-banner.svg           # البانر الرئيسي للمشروع
│   ├── system-architecture.svg   # مخطط المعمارية وتدفق البيانات
│   ├── garments-showcase.svg     # كتالوج الموديلات المدعومة
│   └── features-metrics.svg      # ملخص إحصائيات ومعايير النظام
├── prisma/
│   ├── schema.prisma             # قاعدة بيانات الزبائن والمشاريع والتعديلات
│   └── seed.ts                   # بيانات تجريبية جاهزة للتشغيل
├── src/
│   ├── app/                      # صفحات Next.js 15 App Router (منسق خفيف فقط)
│   │   ├── api/                  # مسارات الـ API الخلفية (Gemini Vision, Clients, etc.)
│   │   ├── clients/              # إدارة الزبونات وتسجيل القياسات
│   │   ├── projects/             # سجل وأرشيف مشاريع البترونات المحفوظة
│   │   ├── studio/               # استوديو رسم البترونات و CAD Canvas
│   │   ├── vision/               # شاشة رفع وتحليل الصور بالذكاء الاصطناعي
│   │   ├── layout.tsx            # التنسيق العام والتنقل المخصص للأجهزة اللمسية
│   │   └── page.tsx              # لوحة التحكم الرئيسية (Dashboard)
│   │
│   ├── features/                 # ميزات النظام المستقلة (Feature-Driven Modules)
│   │   ├── adjustments/          # منطق وسجل تتبع التعديلات والتعلم الذكي
│   │   │   ├── components/       # جدول تاريخ التعديلات والـ Delta Diff
│   │   │   ├── services/         # خدمة adjustmentsTracker.ts
│   │   │   └── index.ts          # النقطة العامة للميزة
│   │   │
│   │   ├── ai-vision/            # منطق تحليل الصور ورؤية Gemini AI
│   │   │   ├── components/       # VisualDropzone, SideBySideReview, AttributePill
│   │   │   ├── prompts/          # تعليمات تفكيك الموديل باللغة العربية والإنجليزية
│   │   │   ├── schemas/          # مخططات Zod الصارمة لمخرجات الـ AI
│   │   │   ├── services/         # geminiVisionService.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── clients/              # إدارة الزبائن والقياسات والمانيكان
│   │   │   ├── components/       # InteractiveMannequin, MeasurementForm, ClientCard
│   │   │   ├── services/         # clientService.ts
│   │   │   ├── schemas/          # clientSchema.ts
│   │   │   └── index.ts
│   │   │
│   │   └── pattern-engine/       # محرك البترونات الهندسي (CAD Core)
│   │       ├── components/       # PatternCanvas, PieceInspector, PrintSettingsModal
│   │       ├── designs/          # 12 خوارزمية هندسية لتوليد البترونات
│   │       ├── exporters/        # pdfTiler.ts (A4 Tiler) & svgRenderer.ts
│   │       ├── hooks/            # usePatternGenerator, useZoomPan
│   │       └── index.ts
│   │
│   └── shared/                   # الأدوات والمكونات العامة المشتركة
│       ├── components/           # Button, Input, Modal, Slider, Tooltip
│       ├── lib/                  # prisma.ts, utils.ts
│       └── utils/                # unitConversion.ts, geometryMath.ts
│
├── AGENTS.md                     # ميثاق القواعد والمعايير الصارمة لبيئة التطوير
├── package.json
└── tailwind.config.ts
```

---

## 👗 كتالوج الموديلات والبترونات الهندسية (Supported Garments)

يتضمن محرك **PatternAI CAD** اثنتا عشرة (12) خوارزمية رياضية دقيقة لتوليد البترونات، تم تصميمها ومراجعتها هندسياً:

<img src="./assets/garments-showcase.svg" alt="PatternAI Garments Showcase" width="100%" />

| # | اسم الموديل | المعرّف التقني | الوصف والخصائص الهندسية |
|---|---|---|---|
| 1 | **فستان مجسم** | `fitted-dress` | بنس الصدر والخصر، تشريح أمامي وخلفي كامل مع خط السحاب وتحديد الخصر |
| 2 | **فستان كلوش / إيه لاين** | `flare-dress` | اتساع انسيابي تدريجي من الخصر حتى الذيل مع توزيع متجانس للأنسجة |
| 3 | **فستان عروس البحر (سمكة)** | `mermaid-dress` | تجسيم محكم حتى مستوى أعلى الركبة ثم انفراج درامي واسع مع خيار الذيل |
| 4 | **فستان إمبراطوري** | `empire-dress` | قصة صدر مرتفعة تحت خط الصدر مباشرة مع تنورة متهدلة ناعمة مريحة |
| 5 | **عباية وقفطان شرقي** | `abaya-kaftan` | قصة خليجية ومغربية فضفاضة انسيابية مع أكمام كيمونو متصلة وخيارات ياقة |
| 6 | **كورساج أساسي** | `bodice-block` | أساس رسم البلوزات والقمصان والفساتين مع بنس الكتف والوسط |
| 7 | **تنورة مستقيمة** | `basic-skirt` | تنورة كلاسيكية مع بنس خصر أمامية وخلفية وكمر محكم وفتحة مشي |
| 8 | **تنورة كلوش دائرية** | `circle-skirt` | كلوش كامل (Full 360°) ونصف كلوش بحسابات نصف قطر الخصر الدقيقة |
| 9 | **بنطال أساسي** | `basic-trouser` | بنطال نسائي محكم مع حسابات خط الحجر والسرج والفخذ وركبة القدم |
| 10 | **كم أساسي مقوس** | `basic-sleeve` | كم كلاسيكي مع تاج كم (Sleeve Cap) يتطابق هندسياً مع دوران حرملة الإبط |
| 11 | **كم رغلان رياضي** | `raglan-sleeve` | كم ممتد مباشرة من الياقة لحرية حركة فائقة بدون خياطة كتف تقليدية |
| 12 | **جاكيت وبليزر مهيكل** | `jacket-block` | قصة مهيكلة بياقة ريفير (Notch Lapel) وقصة برنسيس مع تداخل أزرار أمامي |

---

## 🛠️ التقنيات المستخدمة (Tech Stack)

| المجال | التقنية | الوظيفة في المشروع |
|---|---|---|
| **الإطار البرمجي (Framework)** | [Next.js 15 (App Router)](https://nextjs.org/) | توجيه الصفحات ومعالجة الـ SSR و Server Actions |
| **لغة البرمجة (Language)** | [TypeScript 5.7 (Strict Mode)](https://www.typescriptlang.org/) | حظر الـ `any` بنسبة 100% وكتابة أكواد آمنة تماماً |
| **واجهة المستخدم (UI/Styling)** | [TailwindCSS 3.4](https://tailwindcss.com/) + Vanilla CSS | تصميم راقٍ مستوحى من معايير `UI/UX Pro Max` |
| **الذكاء الاصطناعي (AI Vision)** | [Google Gemini Generative AI](https://deepmind.google/technologies/gemini/) | تحليل وتفكيك صور الموديلات واستخراج الخصائص |
| **قاعدة البيانات (ORM & DB)** | [Prisma 6](https://www.prisma.io/) + SQLite / PostgreSQL | تخزين ملفات الزبونات، القياسات، المشاريع، وسجل التعديلات |
| **توليد الـ PDF (Tiling Engine)** | [jsPDF 2.5](https://github.com/parallax/jsPDF) | تقطيع وطباعة بترونات CAD على أوراق A4 بمقياس 1:1 |
| **التحقق من البيانات (Validation)** | [Zod 3.24](https://zod.dev/) | التحقق الصارم من صحة المدخلات ومخرجات الذكاء الاصطناعي |
| **الأيقونات (Iconography)** | [Lucide React](https://lucide.dev/) | أيقونات متجهة عصرية تدعم التفاعل واللمس |

---

## 🚀 دليل التثبيت والتشغيل السريع (Getting Started)

### 1. المتطلبات الأساسية (Prerequisites)
- تثبيت [Node.js](https://nodejs.org/) (الإصدار `18.18.0` أو أحدث)
- مفتاح API مجاني أو مدفوع من [Google AI Studio](https://aistudio.google.com/)

### 2. استنساخ المستودع (Clone Repository)
```bash
git clone git@github.com:M-Almasry/PatternAI.git
cd PatternAI
```

### 3. تثبيت الاعتماديات (Install Dependencies)
```bash
npm install
```

### 4. إعداد المتغيرات البيئية (Environment Variables)
قم بإنشاء ملف `.env` في المجلد الرئيسي أو انسخه من `.env.example`:
```env
DATABASE_URL="file:./dev.db"
GEMINI_API_KEY="your_actual_gemini_api_key_here"
```

### 5. إعداد قاعدة البيانات والبيانات التجريبية (Database Setup)
```bash
# إنشاء وتحديث جداول قاعدة البيانات
npm run db:push

# (اختياري) تعبئة بيانات تجريبية لزبونات وبترونات مسبقة
npm run db:seed
```

### 6. تشغيل خادم التطوير (Run Development Server)
```bash
npm run dev
```

افتح المتصفح على الرابط: **[http://localhost:3000](http://localhost:3000)** لتجربة استوديو البترونات!

---

## 📜 الأوامر والسكربتات المتاحة (Available Scripts)

| الأمر | الوصف |
|---|---|
| `npm run dev` | تشغيل خادم التطوير المحلي مع خاصية Hot-Reload |
| `npm run build` | بناء نسخة الإنتاج النهائية للمشروع |
| `npm run start` | تشغيل خادم الإنتاج المترجم |
| `npm run type-check` | فحص أنواع TypeScript والتأكد من خلو المشروع من أي أخطاء |
| `npm run lint` | فحص جودة وتنسيق الكود وفق معايير Next.js |
| `npm run db:push` | مزامنة مخطط Prisma مع قاعدة البيانات بدون إنشاء Migrations |
| `npm run db:studio` | فتح لوحة تحكم Prisma Studio المرئية لإدارة البيانات |
| `npm run db:seed` | حقن قاعدة البيانات بالزبائن والبترونات التجريبية |

---

## 📐 المعايير الهندسية وقواعد الكود (Architecture & Rules)

المشروع يخضع لميثاق قواعد صارم وموثق في [AGENTS.md](./AGENTS.md):

1. **حظر الـ `any` قطعيًا (Zero-Any Policy):** يمنع استخدام `any` في أي مكان. نستخدم `unknown` مع Type Guards أو Zod Schemas.
2. **حدود الميزات الصارمة (Strict Feature Boundaries):** لا يتم استيراد أي ملف داخلي بين ميزة وأخرى إلا عبر نقطة الدخول الموحدة `src/features/<feature>/index.ts`.
3. **تصميم واجهات مهيأة للمس (Touch Accessibility):** الحد الأدنى لأي زر تفاعلي هو `48×48px` مع تباين ألوان يتجاوز `7:1` (معيار WCAG AAA).
4. **أرقام القياسات الموحدة:** عرض جميع الأرقام بخط `tabular-nums` لضمان محاذاة الفواصل العشرية والسنتيمترات بدقة.
5. **التوثيق وسجل التعديلات (Conventional Commits):** التزام كامل بصيغ الـ Commits القياسية (`feat:`, `fix:`, `refactor:`, `docs:`).

---

## 🤝 المساهمة والتطوير (Contributing)

نرحب بكافة المساهمات لتطوير المنظومة! إذا كان لديك اقتراح لتحسين خوارزمية بترون معينة أو إضافة قصات جديدة:
1. قم بعمل Fork للمستودع.
2. أنشئ فرعاً جديداً لميزتك (`git checkout -b feat/new-garment-algorithm`).
3. قم بعمل Commit لتغييراتك باتباع قواعد [Conventional Commits](https://www.conventionalcommits.org/).
4. ارفع الفرع وافتح Pull Request مع توضيح التعديلات الحسابية.

---

## 📄 الترخيص (License)

هذا المشروع مرخص تحت رخصة **MIT License** - راجع ملف [LICENSE](./LICENSE) للمزيد من التفاصيل.

---

<div align="center">
  <sub>صُمم وطُوّر بكل فخر واعتزاز لدعم الوالدة ومصممي وخياطي الأزياء العرب في كل مكان ❤️</sub>
</div>
