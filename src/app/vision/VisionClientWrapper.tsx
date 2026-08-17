"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  VisualDropzone,
  SideBySideReview,
  type AiAnalysisResult,
  type ExtractedGarmentFeatures,
} from "@/features/ai-vision";
import { Sparkles, Cpu, Zap, Flame } from "lucide-react";
import { useToast } from "@/shared/components/Toast";
import { cn } from "@/shared/utils/cn";

export default function VisionClientWrapper() {
  const router = useRouter();
  const [selectedModel, setSelectedModel] = useState<"simple" | "complex" | "lite">("simple");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AiAnalysisResult | null>(null);
  const { error, success } = useToast();

  const handleAnalyzeMulti = async (
    images: Array<{ base64: string; mimeType: string; role: string }>
  ) => {
    if (images.length === 0 || !images[0]) return;
    setPreviewUrl(images[0].base64);
    setIsAnalyzing(true);

    try {
      const res = await fetch("/api/vision/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images,
          model: selectedModel,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "فشل تحليل الصور بالذكاء الاصطناعي");
      }

      setAnalysisResult(json.data);
      success(`تم تحليل ${images.length} صورة بنجاح بواسطة ${json.data.modelUsed}!`);
    } catch (e) {
      console.error(e);
      error(e instanceof Error ? e.message : "حدث خطأ أثناء الاتصال بنموذج Gemini");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApplyToStudio = (features: ExtractedGarmentFeatures) => {
    let garmentParam = "a-line-dress";

    if (features.garmentCategory === "dress") {
      if (features.silhouette === "mermaid") garmentParam = "mermaid-dress";
      else if (features.silhouette === "empire" || features.waistline === "empire") garmentParam = "empire-dress";
      else if (features.silhouette === "fitted") garmentParam = "fitted-dress";
      else garmentParam = "a-line-dress";
    } else if (features.garmentCategory === "skirt") {
      if (features.silhouette === "flared") garmentParam = "circle-skirt";
      else garmentParam = "basic-skirt";
    } else if (features.garmentCategory === "bodice_top") {
      if (features.neckline === "shirt_collar" || features.neckline === "high_collar") garmentParam = "jacket-block";
      else garmentParam = "bodice-block";
    }

    try {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("patternai_ai_features", JSON.stringify(features));
        if (previewUrl) {
          sessionStorage.setItem("patternai_ai_preview", previewUrl);
        }
      }
    } catch (e) {
      console.warn("Could not save to sessionStorage", e);
    }

    router.push(`/studio?garment=${garmentParam}&from=ai`);
  };

  const handleRetake = () => {
    setPreviewUrl(null);
    setAnalysisResult(null);
  };

  return (
    <div className="space-y-6 text-right">
      {/* Header with Live Model Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        {/* Model Selector Tabs */}
        <div className="flex items-center gap-1.5 bg-stone-100 p-1.5 rounded-2xl border border-stone-200 text-xs">
          <button
            type="button"
            onClick={() => setSelectedModel("simple")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all",
              selectedModel === "simple"
                ? "bg-teal-700 text-white shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            )}
            title="gemini-3.5-flash-lite (الافتراضي السريع)"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>3.5 Flash-Lite</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedModel("complex")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all",
              selectedModel === "complex"
                ? "bg-amber-600 text-white shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            )}
            title="gemini-3.7-flash (الموديل الأقوى للتفاصيل المعقدة)"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>3.7 Flash</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedModel("lite")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all",
              selectedModel === "lite"
                ? "bg-stone-800 text-white shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            )}
            title="gemini-3.1-flash-lite (الخفيف جداً)"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>3.1 Flash-Lite</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-black text-stone-900">
              تحليل صور الموديل بالذكاء الاصطناعي
            </h1>
            <p className="text-xs text-stone-500">
              ارفعي حتى 3 صور (الأمام، الظهر، تفاصيل القماش) لاستخراج البترون وتفاصيل الخياطة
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
          onAnalyzeMulti={handleAnalyzeMulti}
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
