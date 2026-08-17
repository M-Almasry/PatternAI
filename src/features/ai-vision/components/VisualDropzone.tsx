"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, Sparkles, X, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/shared/components/Button";
import { cn } from "@/shared/utils/cn";

export interface SelectedImageSlot {
  id: string;
  role: "front" | "back" | "detail";
  title: string;
  subtitle: string;
  isRequired: boolean;
  base64: string | null;
  previewUrl: string | null;
}

export interface VisualDropzoneProps {
  onAnalyzeMulti: (images: Array<{ base64: string; mimeType: string; role: string }>) => void;
  isLoading?: boolean;
}

// Built-in sample dresses for instant testing
const SAMPLE_MODELS = [
  {
    name: "فستان A-Line كلاسيكي",
    desc: "ياقة V، أكمام 3/4، قصة واسعة",
    svgPreview: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="100%" height="100%" fill="%23f5f5f4"/><path d="M70,30 L100,70 L130,30 L160,50 L140,110 L125,105 L160,270 L40,270 L75,105 L60,110 L40,50 Z" fill="%230f766e" opacity="0.85"/><circle cx="100" cy="20" r="14" fill="%23d6d3d1"/></svg>`,
  },
  {
    name: "تنورة مستقيمة بخصر عالي",
    desc: "تنورة كلاسيكية، سحاب خلفي",
    svgPreview: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="100%" height="100%" fill="%23f5f5f4"/><path d="M60,60 L140,60 L150,110 L145,260 L55,260 L50,110 Z" fill="%23b45309" opacity="0.85"/><line x1="100" y1="60" x2="100" y2="120" stroke="%23fff" stroke-dasharray="3 3"/></svg>`,
  },
  {
    name: "بلوزة وكورساج كلاسيكي",
    desc: "ياقة مستديرة، قصة مجسمة مع بنس",
    svgPreview: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"><rect width="100%" height="100%" fill="%23f5f5f4"/><path d="M75,30 Q100,50 125,30 L160,55 L145,120 L135,115 L140,200 L60,200 L65,115 L55,120 L40,55 Z" fill="%234338ca" opacity="0.85"/></svg>`,
  },
];

export function VisualDropzone({ onAnalyzeMulti, isLoading = false }: VisualDropzoneProps) {
  const [slots, setSlots] = useState<SelectedImageSlot[]>([
    {
      id: "slot-front",
      role: "front",
      title: "صورة الأمام (Front View)",
      subtitle: "أساسية: للياقة والقصة والأكمام",
      isRequired: true,
      base64: null,
      previewUrl: null,
    },
    {
      id: "slot-back",
      role: "back",
      title: "صورة الظهر (Back View)",
      subtitle: "اختيارية: للسحاب والظهر والذيل",
      isRequired: false,
      base64: null,
      previewUrl: null,
    },
    {
      id: "slot-detail",
      role: "detail",
      title: "تفاصيل القماش (Fabric / Detail)",
      subtitle: "اختيارية: للمطاطية والراحة (Ease)",
      isRequired: false,
      base64: null,
      previewUrl: null,
    },
  ]);

  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSlotClick = (slotId: string) => {
    setActiveSlotId(slotId);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeSlotId) return;

    if (!file.type.startsWith("image/")) {
      alert("يرجى اختيار ملف صورة صالح (JPEG أو PNG أو WebP)");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setSlots((prev) =>
        prev.map((s) =>
          s.id === activeSlotId ? { ...s, base64: dataUrl, previewUrl: dataUrl } : s
        )
      );
      setActiveSlotId(null);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleRemoveImage = (slotId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, base64: null, previewUrl: null } : s))
    );
  };

  const handleStartAnalysis = () => {
    const filled = slots
      .filter((s) => s.base64 !== null)
      .map((s) => ({
        base64: s.base64!,
        mimeType: s.base64!.startsWith("data:image/png") ? "image/png" : "image/jpeg",
        role: s.role,
      }));

    if (filled.length === 0) {
      alert("يرجى إضافة صورة الأمام الأساسية على الأقل للبدء بالتحليل");
      return;
    }

    onAnalyzeMulti(filled);
  };

  const handleSampleSelect = (sampleSvg: string) => {
    onAnalyzeMulti([
      {
        base64: sampleSvg,
        mimeType: "image/svg+xml",
        role: "front",
      },
    ]);
  };

  const hasFrontImage = !!slots[0]?.base64;
  const totalUploaded = slots.filter((s) => s.base64 !== null).length;

  return (
    <div className="space-y-6 text-right">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Multi-Image Slot Header Card */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border-2 border-stone-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-teal-100 text-teal-800 font-mono">
              {totalUploaded} من 3 صور مختارة
            </span>
            <span className="text-xs text-stone-500">
              (يمكنك رفع حتى 3 صور لتغطية الأمام والظهر وتفاصيل القماش)
            </span>
          </div>
          <h3 className="text-base font-black text-stone-900">
            بطاقات رفع صور الموديل (Multi-View Vision)
          </h3>
        </div>

        {/* 3 Interactive Slots Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {slots.map((slot) => {
            const hasImage = !!slot.base64;

            return (
              <div
                key={slot.id}
                onClick={() => !hasImage && handleSlotClick(slot.id)}
                className={cn(
                  "relative flex flex-col items-center justify-center p-4 rounded-3xl border-2 transition-all select-none min-h-[220px]",
                  hasImage
                    ? "border-teal-700 bg-teal-50/20"
                    : slot.isRequired
                    ? "border-dashed border-teal-500 bg-teal-50/30 hover:bg-teal-50/60 cursor-pointer shadow-sm"
                    : "border-dashed border-stone-300 bg-stone-50 hover:bg-stone-100 cursor-pointer"
                )}
              >
                {hasImage ? (
                  <div className="w-full flex flex-col items-center gap-3">
                    <div className="relative w-full h-36 rounded-2xl overflow-hidden border border-teal-200 bg-white flex items-center justify-center">
                      <img
                        src={slot.previewUrl!}
                        alt={slot.title}
                        className="w-full h-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={(e) => handleRemoveImage(slot.id, e)}
                        className="absolute top-2 left-2 w-8 h-8 rounded-full bg-stone-900/80 hover:bg-rose-600 text-white flex items-center justify-center transition-colors shadow-md cursor-pointer"
                        title="حذف الصورة"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-center w-full">
                      <span className="text-xs font-bold text-teal-950 block">{slot.title}</span>
                      <button
                        type="button"
                        onClick={() => handleSlotClick(slot.id)}
                        className="text-[11px] font-bold text-teal-700 hover:underline mt-0.5 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>تغيير الصورة</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center p-2">
                    <div
                      className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center mb-3 shadow-inner",
                        slot.isRequired
                          ? "bg-teal-700 text-white"
                          : "bg-stone-200 text-stone-600"
                      )}
                    >
                      {slot.isRequired ? <UploadCloud className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
                    </div>

                    <h4 className="font-bold text-sm text-stone-900 mb-1">{slot.title}</h4>
                    <p className="text-xs text-stone-500 max-w-[200px] mb-3">{slot.subtitle}</p>

                    <span
                      className={cn(
                        "text-[11px] font-bold px-3 py-1 rounded-full",
                        slot.isRequired
                          ? "bg-teal-100 text-teal-900"
                          : "bg-stone-200 text-stone-700"
                      )}
                    >
                      {slot.isRequired ? "إلزامية" : "اختيارية"}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Master Action Button */}
        <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-stone-100">
          <p className="text-xs text-stone-500">
            💡 <strong>نصيحة:</strong> إضافة صورة الظهر تساعد الذكاء الاصطناعي في تحديد نوع السحاب والفتحات الخلفية بدقة 100%.
          </p>

          <Button
            type="button"
            variant="primary"
            size="lg"
            disabled={!hasFrontImage}
            isLoading={isLoading}
            onClick={handleStartAnalysis}
            leftIcon={<Sparkles className="w-5 h-5" />}
            className="w-full sm:w-auto min-w-[240px]"
          >
            {isLoading ? "جاري التحليل الهندسي..." : "بدء تحليل الموديل بالـ AI"}
          </Button>
        </div>
      </div>

      {/* Preset Test Models */}
      <div className="bg-white p-5 rounded-3xl border-2 border-stone-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-stone-100 pb-2">
          <span className="text-xs text-stone-500 font-medium">اضغطي لتجربة سريعة</span>
          <div className="flex items-center gap-1.5 font-bold text-stone-900 text-sm">
            <span>أو جربي نماذج تصاميم جاهزة</span>
            <Sparkles className="w-4 h-4 text-amber-600" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SAMPLE_MODELS.map((model, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSampleSelect(model.svgPreview)}
              className="flex items-center gap-3 p-3 rounded-2xl border border-stone-200 hover:border-teal-600 hover:bg-teal-50/50 transition-all text-right group min-h-[50px] cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden shrink-0 flex items-center justify-center">
                <img
                  src={model.svgPreview}
                  alt={model.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                />
              </div>
              <div>
                <h4 className="font-bold text-xs sm:text-sm text-stone-900 group-hover:text-teal-900">
                  {model.name}
                </h4>
                <p className="text-[11px] text-stone-500">{model.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
