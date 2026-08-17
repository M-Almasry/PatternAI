# ميثاق القواعد والمعايير البرمجية لمشروع PatternAI (Rules & Architecture Standards)

هذا الملف يحدد القواعد الإلزامية لتطوير وصيانة مشروع **PatternAI**، لضمان أعلى مستويات النظافة المعمارية وجودة الكود وتجربة المستخدم.

---

## 1. قواعد معمارية الميزات (Feature-Driven Architecture)

1. **تقسيم الميزات المستقلة (`src/features/`)**:
   - كل ميزة توجد في مجلد مستقل بذاته (`clients`, `pattern-engine`, `ai-vision`, `adjustments`, `auth-settings`).
   - الهيكل الداخلي لكل ميزة يتكون حصراً من:
     - `components/`: مكونات واجهة المستخدم الخاصة بالميزة فقط.
     - `hooks/`: خطافات React المخصصة لمنطق الحالة الخاص بالميزة.
     - `services/`: دوال استدعاء قواعد البيانات و APIs.
     - `types/`: تعريفات TypeScript الخاصة بالميزة.
     - `schemas/`: مخططات Zod للتحقق من صحة البيانات.
     - `index.ts`: نقطة الخروج العامة الوحيدة (Public API).

2. **قاعدة حدود الميزات (Strict Feature Boundaries)**:
   - يمنع منعاً باتاً استيراد ملف داخلي من ميزة أخرى بشكل مباشر (مثل `import from '@/features/clients/components/Form'`).
   - أي استيراد بين الميزات يجب أن يمر عبر ملف `index.ts` للميزة المصدرة:
     ```typescript
     // ✅ صحيح
     import { ClientCard, useClients, type Client } from '@/features/clients';

     // ❌ ممنوع
     import { ClientCard } from '@/features/clients/components/ClientCard';
     ```

3. **المجلد المشترك (`src/shared/`)**:
   - يحتوي فقط على المكونات والأدوات العامة التي لا ترتبط بمنطق عمل ميزة بعينها (مثل `Button`, `Input`, `Modal`, `cn`, `unitConversion`).
   - لا يجوز لأي ملف في `src/shared/` استيراد أي شيء من `src/features/`.

4. **توجيه الصفحات (`src/app/`)**:
   - صفحات App Router تعمل كـ "منسق" (Orchestrator) خفيف فقط، وتستدعي مكونات الميزات دون كتابة منطق معقد داخل الصفحات نفسها.

---

## 2. قواعد ولغة البرمجة الصارمة (Strict TypeScript & Code Quality)

1. **حظر الـ `any` بشكل قطعي**:
   - يمنع استخدام `any` في أي ملف داخل المشروع.
   - في حال عدم التأكد من النوع، استخدم `unknown` مع Type Guards أو التحقق عبر Zod.
2. **التحقق من البيانات عبر Zod**:
   - جميع مدخلات النماذج، ومخرجات الـ AI، وطلبات الـ API يجب أن يتم التحقق منها عبر Zod Schemas صارمة قبل المعالجة.
3. **التعامل مع الأخطاء بنمط `Result<T, E>` أو الـ `ApiResponse<T>` القياسي**:
   ```typescript
   export type ApiResponse<T> =
     | { success: true; data: T; message?: string }
     | { success: false; error: string; code?: string };
   ```
4. **تسمية الملفات والدوال**:
   - المكونات: PascalCase (مثل `MeasurementForm.tsx`, `PatternCanvas.tsx`).
   - الأدوات والخدمات: camelCase (مثل `clientService.ts`, `pdfTiler.ts`).
   - ملفات الأنواع: `types.ts` أو `garment.types.ts`.
   - ملفات المخططات: `schemas.ts` أو `validation.schemas.ts`.

---

## 3. معايير واجهة المستخدم وتجربة الاستخدام (UI/UX Pro Max)

1. **الجمهور المستهدف**:
   - الوالدة ومصممو الأزياء. الأولوية للوضوح، الخط العربي الكبير والمريح (Tajawal / Readex Pro)، والواجهات الخالية من التعقيد.
2. **إمكانية الوصول واللمس (Touch Accessibility)**:
   - الحد الأدنى لمساحة أي زر أو عنصر تفاعلي هو `48×48px` (Touch Target Size).
   - تباين ألوان النصوص مع الخلفية لا يقل عن `7:1` (WCAG AAA).
   - أرقام القياسات تعرض دائماً بخط موحد `tabular-nums` مع ملصق الوحدة (`سم` / `cm`).
3. **التحقق اللحظي والحفظ التلقائي**:
   - حفظ فوري للمسودات في `localStorage` لمنع ضياع أي قياس عند إغلاق المتصفح أو انقطاع الإنترنت.
   - إرشادات بصرية تفاعلية (Interactive Mannequin) تضيء مكان شريط القياس فور الوقوف على الحقل المطلوب.
4. **شاشة مراجعة الـ AI (Side-by-Side Review)**:
   - دائماً توفر مقارنة بصرية بين الصورة والخصائص المستخرجة بنقرة زر للتعديل السريع والتأكيد.

---

## 4. معايير Git وسجل التعديلات (Git Conventions)

1. **المستودع الرسمي**: `git@github.com:M-Almasry/PatternAI.git`
2. **رسائل الـ Commits القياسية (Conventional Commits)**:
   - `feat(clients): add visual measurement form with interactive mannequin`
   - `feat(pattern-engine): integrate freesewing svg tiler with A4 print output`
   - `feat(ai-vision): add gemini structured vision parser for dress attributes`
   - `fix(studio): correct seam allowance scaling on A4 export`
   - `refactor(shared): optimize svg rendering and pinch-to-zoom performance`
   - `docs: update rules and architecture guidelines`
3. **التوثيق الفوري**: يتم عمل commit موثق بعد إنجاز كل وحدة أو ميزة بنجاح.
