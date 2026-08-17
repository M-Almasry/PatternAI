"use client";

import React, { useState } from "react";
import type { ExtractedGarmentFeatures, AiAnalysisResult } from "../types";
import { AttributePill } from "./AttributePill";
import { Button } from "@/shared/components/Button";
import { Sparkles, Scissors, RotateCcw } from "lucide-react";
import { useToast } from "@/shared/components/Toast";

export interface SideBySideReviewProps {
  imagePreviewUrl: string;
  analysisResult: AiAnalysisResult;
  onApplyToStudio: (features: ExtractedGarmentFeatures) => void;
  onRetake: () => void;
}

const NECKLINE_OPTIONS = [
  { value: "round", label: "ياقة مستديرة (Round)" },
  { value: "v_neck", label: "ياقة سبعة (V-Neck)" },
  { value: "boat", label: "ياقة قارب واسعة (Boat)" },
  { value: "square", label: "ياقة مربعة (Square)" },
  { value: "sweetheart", label: "ياقة قلب (Sweetheart)" },
  { value: "high_collar", label: "ياقة عالية / كول (High Collar)" },
  { value: "shirt_collar", label: "ياقة قميص كلاسيكية (Shirt Collar)" },
  { value: "off_shoulder", label: "ياقة عارية الكتفين (Off-Shoulder)" },
  { value: "straight", label: "ياقة مستقيمة أفقية (Straight / Bandeau)" },
  { value: "strapless", label: "بدون حمالات (Strapless)" },
  { value: "cowl", label: "ياقة درابيه متهدلة (Cowl Neck)" },
  { value: "halter", label: "ياقة حول الرقبة (Halter Neck)" },
  { value: "scoop", label: "ياقة دائرية عميقة (Scoop Neck)" },
];

const SLEEVE_OPTIONS = [
  { value: "sleeveless", label: "بدون أكمام (كَت / Sleeveless)" },
  { value: "cap", label: "كم قصير جداً (Cap Sleeve)" },
  { value: "short", label: "كم قصير عادي (Short)" },
  { value: "elbow", label: "كم حتى الكوع (Elbow Length)" },
  { value: "three_quarter", label: "كم ثلاثة أرباع (3/4 Sleeve)" },
  { value: "long", label: "كم طويل كامل (Full Long)" },
  { value: "flutter", label: "كم كشكش مموج (Flutter Sleeve)" },
  { value: "bishop", label: "كم منفوخ بأسورة (Bishop Sleeve)" },
];

const SILHOUETTE_OPTIONS = [
  { value: "a_line", label: "قصة واسعة تدريجياً (A-Line)" },
  { value: "fitted", label: "قصة مجسمة ومخصرة (Fitted)" },
  { value: "straight", label: "قصة مستقيمة كلاسيكية (Straight)" },
  { value: "flared", label: "قصة كلوش واسعة جداً (Flared)" },
  { value: "oversized", label: "قصة فضفاضة واسعة (Oversized)" },
  { value: "mermaid", label: "قصة حورية البحر (Mermaid)" },
  { value: "empire", label: "قصة إمبير واسعة من تحت الصدر" },
];

const WAISTLINE_OPTIONS = [
  { value: "natural", label: "خصر طبيعي (Natural Waist)" },
  { value: "high_waist", label: "خصر مرتفع (High Waist)" },
  { value: "empire", label: "خصر إمبير تحت الصدر (Empire)" },
  { value: "drop_waist", label: "خصر منخفض عند الورك (Drop Waist)" },
  { value: "none", label: "بدون خط خصر محدد (No Waistline)" },
];

const SKIRT_LENGTH_OPTIONS = [
  { value: "mini", label: "قصير فوق الركبة بكثير (Mini)" },
  { value: "above_knee", label: "فوق الركبة بقليل" },
  { value: "knee", label: "عند الركبة تماماً (Knee)" },
  { value: "midi", label: "ميدي تحت الركبة (Midi)" },
  { value: "maxi", label: "طويل ماكسي حتى الكاحل (Maxi)" },
  { value: "floor", label: "طويل يلامس الأرض (Floor Length)" },
];

const CLOSURE_OPTIONS = [
  { value: "back_zipper", label: "سحاب خلفي مخفي (Back Zipper)" },
  { value: "side_zipper", label: "سحاب جانبي (Side Zipper)" },
  { value: "front_buttons", label: "أزرار أمامية (Front Buttons)" },
  { value: "wrap", label: "لف وتطويق (Wrap Style)" },
  { value: "pullover", label: "بدون فتحات / قماش ليكرا مطاط" },
  { value: "corset", label: "رباط كورسيه خلفي (Lace-up Corset)" },
];

export function SideBySideReview({
  imagePreviewUrl,
  analysisResult,
  onApplyToStudio,
  onRetake,
}: SideBySideReviewProps) {
  const [features, setFeatures] = useState<ExtractedGarmentFeatures>(analysisResult.features);
  const [adjustmentsCount, setAdjustmentsCount] = useState(0);
  const { success } = useToast();

  const handleUpdate = async <K extends keyof ExtractedGarmentFeatures>(
    key: K,
    val: ExtractedGarmentFeatures[K]
  ) => {
    const originalVal = String(features[key]);
    const newVal = String(val);

    setFeatures((prev) => ({ ...prev, [key]: val }));
    setAdjustmentsCount((prev) => prev + 1);

    // Save adjustment to database if designId exists
    if (analysisResult.designId) {
      try {
        await fetch("/api/adjustments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            designId: analysisResult.designId,
            fieldName: String(key),
            originalValue: originalVal,
            adjustedValue: newVal,
            note: "تعديل يدوي من شاشة المراجعة",
          }),
        });
      } catch (err) {
        console.warn("Could not log adjustment to database:", err);
      }
    }
  };

  const handleConfirm = () => {
    success("تم اعتماد خيارات الموديل وحفظها في السجل!");
    onApplyToStudio(features);
  };

  return (
    <div className="space-y-6 text-right">
      {/* Top Banner */}
      <div className="bg-teal-50 border-2 border-teal-200 p-4 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-700 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-teal-950 text-base">
              مراجعة وتأكيد تحليل الذكاء الاصطناعي ({analysisResult.modelUsed})
            </h3>
            <p className="text-xs text-teal-800">
              تم استخراج تفاصيل الموديل بنجاح؛ يمكنك مراجعة وتعديل أي خيار بنقرة واحدة.
            </p>
          </div>
        </div>

        {adjustmentsCount > 0 && (
          <span className="text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1.5 rounded-full shrink-0">
            تم تسجيل {adjustmentsCount} تعديل في قاعدة البيانات
          </span>
        )}
      </div>

      {/* Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* RIGHT (7 cols): Extracted Feature Cards */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AttributePill
              label="نوع الياقة (Neckline)"
              value={features.neckline}
              options={NECKLINE_OPTIONS}
              confidence={features.confidence.neckline}
              onChange={(val) => handleUpdate("neckline", val as ExtractedGarmentFeatures["neckline"])}
            />
            <AttributePill
              label="طول ونوع الكم (Sleeves)"
              value={features.sleeveLength}
              options={SLEEVE_OPTIONS}
              confidence={features.confidence.sleeveLength}
              onChange={(val) => handleUpdate("sleeveLength", val as ExtractedGarmentFeatures["sleeveLength"])}
            />
            <AttributePill
              label="قصة الموديل (Silhouette)"
              value={features.silhouette}
              options={SILHOUETTE_OPTIONS}
              confidence={features.confidence.silhouette}
              onChange={(val) => handleUpdate("silhouette", val as ExtractedGarmentFeatures["silhouette"])}
            />
            <AttributePill
              label="موضع خط الخصر (Waistline)"
              value={features.waistline}
              options={WAISTLINE_OPTIONS}
              confidence={features.confidence.waistline}
              onChange={(val) => handleUpdate("waistline", val as ExtractedGarmentFeatures["waistline"])}
            />
            <AttributePill
              label="طول التنورة / الفستان (Length)"
              value={features.skirtLength}
              options={SKIRT_LENGTH_OPTIONS}
              confidence={features.confidence.skirtLength}
              onChange={(val) => handleUpdate("skirtLength", val as ExtractedGarmentFeatures["skirtLength"])}
            />
            <AttributePill
              label="طريقة الإغلاق والفتحات (Closure)"
              value={features.closureType}
              options={CLOSURE_OPTIONS}
              onChange={(val) => handleUpdate("closureType", val as ExtractedGarmentFeatures["closureType"])}
            />
          </div>

          {/* Tailor Advice Box */}
          <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200">
            <h4 className="font-bold text-amber-950 text-sm mb-1">
              ملاحظات وتوصيات تفصيل التصميم:
            </h4>
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
              {features.tailorNotesAr}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <Button
              variant="outline"
              onClick={onRetake}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              تغيير الصورة
            </Button>
            <Button
              variant="primary"
              size="lg"
              onClick={handleConfirm}
              leftIcon={<Scissors className="w-5 h-5" />}
            >
              تأكيد وتطبيق لتوليد البترون الفوري
            </Button>
          </div>
        </div>

        {/* LEFT (5 cols): Model Image Preview */}
        <div className="lg:col-span-5 bg-white p-4 rounded-3xl border-2 border-stone-200 shadow-sm sticky top-24">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-stone-100">
            <span className="text-xs font-mono text-stone-400">
              {analysisResult.modelUsed}
            </span>
            <h4 className="font-bold text-stone-900 text-sm">صورة الموديل المرفوعة</h4>
          </div>

          <div className="w-full h-80 rounded-2xl bg-stone-100 overflow-hidden border border-stone-200 flex items-center justify-center">
            <img
              src={imagePreviewUrl}
              alt="Model Preview"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
