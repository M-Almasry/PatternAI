"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  VisualDropzone,
  SideBySideReview,
  type AiAnalysisResult,
  type ExtractedGarmentFeatures,
} from "@/features/ai-vision";
import { Sparkles, KeyRound } from "lucide-react";
import { useToast } from "@/shared/components/Toast";

export default function VisionClientWrapper() {
  const router = useRouter();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AiAnalysisResult | null>(null);
  const { error, success } = useToast();

  const handleImageSelected = async (base64: string, preview: string) => {
    setPreviewUrl(preview);
    setIsAnalyzing(true);

    try {
      const res = await fetch("/api/vision/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          model: "gemini-2.0-flash",
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "فشل تحليل الصورة بالذكاء الاصطناعي");
      }

      setAnalysisResult(json.data);
      success("تم تحليل الموديل بنجاح واستخراج الخصائص بدقة!");
    } catch (e) {
      console.error(e);
      error(e instanceof Error ? e.message : "حدث خطأ أثناء الاتصال بنموذج Gemini");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplyToStudio = (features: ExtractedGarmentFeatures) => {
    let garmentParam = "basic-skirt";
    if (features.garmentCategory === "dress") garmentParam = "a-line-dress";
    if (features.garmentCategory === "bodice_top") garmentParam = "bodice-block";

    router.push(`/studio?garment=${garmentParam}`);
  };

  const handleRetake = () => {
    setPreviewUrl(null);
    setAnalysisResult(null);
  };

  return (
    <div className="space-y-6 text-right">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div className="flex items-center gap-2 bg-stone-100 px-3.5 py-1.5 rounded-full border border-stone-200 text-xs text-stone-600 font-mono">
          <KeyRound className="w-3.5 h-3.5 text-teal-700" />
          <span>Google AI Studio • Gemini Flash-Lite & 3.7 Flash</span>
        </div>

        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-black text-stone-900">
              تحليل صورة الموديل بالذكاء الاصطناعي
            </h1>
            <p className="text-xs text-stone-500">
              تحويل صورة أي تصميم إلى وصف هندسي منظم وخيارات تفصيل قابلة للتعديل
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Flow: Upload or Review */}
      {!analysisResult ? (
        <VisualDropzone
          onImageSelected={handleImageSelected}
          isLoading={isAnalyzing}
        />
      ) : (
        <SideBySideReview
          imagePreviewUrl={previewUrl || ""}
          analysisResult={analysisResult}
          onApplyToStudio={handleApplyToStudio}
          onRetake={handleRetake}
        />
      )}
    </div>
  );
}
