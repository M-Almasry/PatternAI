"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, Image as ImageIcon, Sparkles } from "lucide-react";
import { Button } from "@/shared/components/Button";
import { cn } from "@/shared/utils/cn";

export interface VisualDropzoneProps {
  onImageSelected: (base64: string, previewUrl: string) => void;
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

export function VisualDropzone({ onImageSelected, isLoading = false }: VisualDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("يرجى اختيار ملف صورة صالح (JPEG أو PNG أو WebP)");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      onImageSelected(result, result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-6 text-right">
      {/* Drag and Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "relative flex flex-col items-center justify-center p-8 sm:p-12 border-3 border-dashed rounded-3xl cursor-pointer transition-all duration-200 text-center",
          isDragOver
            ? "border-teal-600 bg-teal-50/50 scale-[0.99]"
            : "border-stone-300 bg-white hover:border-teal-600 hover:bg-stone-50/80"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              processFile(e.target.files[0]);
            }
          }}
        />

        <div className="w-20 h-20 rounded-3xl bg-teal-100/70 text-teal-800 flex items-center justify-center mb-4 shadow-inner">
          <UploadCloud className="w-10 h-10" />
        </div>

        <h3 className="text-xl font-black text-stone-900 mb-2">
          ارفعي صورة الموديل أو التصميم هنا
        </h3>
        <p className="text-sm text-stone-500 max-w-sm mx-auto mb-5 leading-relaxed">
          اسحبي صورة الفستان أو التنورة إلى هنا، أو اضغطي لاختيارها من جهازك أو كاميرا التابلت.
        </p>

        <Button
          type="button"
          variant="primary"
          size="md"
          leftIcon={<ImageIcon className="w-4 h-4" />}
          isLoading={isLoading}
        >
          اختيار صورة من الجهاز
        </Button>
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
              onClick={() => onImageSelected(model.svgPreview, model.svgPreview)}
              className="flex items-center gap-3 p-3 rounded-2xl border border-stone-200 hover:border-teal-600 hover:bg-teal-50/50 transition-all text-right group min-h-[50px]"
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
