"use client";

import React, { useState } from "react";
import { Modal } from "@/shared/components/Modal";
import { Button } from "@/shared/components/Button";
import type { PatternAnnotation } from "../types";
import { StickyNote, Type, Bold } from "lucide-react";
import { cn } from "@/shared/utils/cn";

export interface PatternAnnotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  xMm: number;
  yMm: number;
  existingAnnotation?: PatternAnnotation;
  onAddAnnotation: (annotation: PatternAnnotation) => void;
}

export function PatternAnnotationModal({
  isOpen,
  onClose,
  xMm,
  yMm,
  existingAnnotation,
  onAddAnnotation,
}: PatternAnnotationModalProps) {
  const [text, setText] = useState(existingAnnotation?.text || "");
  const [color, setColor] = useState<"dark" | "teal" | "amber" | "rose" | "stone" | "blue">(
    existingAnnotation?.color || "teal"
  );
  const [fontSize, setFontSize] = useState<number>(existingAnnotation?.fontSize || 14);
  const [fontWeight, setFontWeight] = useState<"normal" | "bold">(
    existingAnnotation?.fontWeight === "bold" ? "bold" : "bold"
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    const newAnnotation: PatternAnnotation = {
      id: existingAnnotation?.id || `ann_${Date.now()}`,
      xMm: existingAnnotation?.xMm ?? Math.round(xMm),
      yMm: existingAnnotation?.yMm ?? Math.round(yMm),
      text: text.trim(),
      color,
      fontSize,
      fontWeight,
      createdAt: existingAnnotation?.createdAt || new Date().toISOString(),
    };

    onAddAnnotation(newAnnotation);
    onClose();
  };

  const colors: Array<{ id: "dark" | "teal" | "amber" | "rose" | "stone" | "blue"; label: string; bgClass: string }> = [
    { id: "teal", label: "تيل", bgClass: "bg-teal-700 text-white" },
    { id: "amber", label: "عنبر", bgClass: "bg-amber-600 text-white" },
    { id: "blue", label: "أزرق", bgClass: "bg-blue-600 text-white" },
    { id: "rose", label: "وردي", bgClass: "bg-rose-600 text-white" },
    { id: "dark", label: "أسود", bgClass: "bg-stone-900 text-white" },
    { id: "stone", label: "رمادي", bgClass: "bg-stone-500 text-white" },
  ];

  const fontSizes = [
    { size: 11, label: "صغير" },
    { size: 14, label: "متوسط" },
    { size: 18, label: "كبير" },
    { size: 24, label: "كبير جداً" },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={existingAnnotation ? "تعديل النص والملاحظة" : "إضافة نص وملاحظة على البترون"}
      description="أضيفي ملصقاً أو توجيهاً للقص يظهر على شاشة التصميم ويُطبع مع البترون والـ SVG"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-right">
        {/* Note Text Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-teal-700" />
            <span>نص الملاحظة / التعليمات:</span>
          </label>
          <input
            type="text"
            required
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="مثال: ثنية 2 سم، فتحة سحاب، كشكشة خفيفة..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-stone-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
          />
        </div>

        {/* Font Size & Weight Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Font Size */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 block">حجم الخط:</label>
            <div className="grid grid-cols-4 gap-1">
              {fontSizes.map((fs) => (
                <button
                  key={fs.size}
                  type="button"
                  onClick={() => setFontSize(fs.size)}
                  className={cn(
                    "py-1.5 text-xs font-bold rounded-lg border transition-all select-none text-center",
                    fontSize === fs.size
                      ? "bg-teal-700 text-white border-teal-700 shadow-sm"
                      : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                  )}
                >
                  {fs.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Weight */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 block">سُمك الخط (الخمل):</label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setFontWeight("normal")}
                className={cn(
                  "py-1.5 px-2 text-xs font-medium rounded-lg border transition-all select-none text-center",
                  fontWeight === "normal"
                    ? "bg-teal-700 text-white border-teal-700 shadow-sm"
                    : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                )}
              >
                عادي (Regular)
              </button>
              <button
                type="button"
                onClick={() => setFontWeight("bold")}
                className={cn(
                  "py-1.5 px-2 text-xs font-black rounded-lg border transition-all select-none flex items-center justify-center gap-1",
                  fontWeight === "bold"
                    ? "bg-teal-700 text-white border-teal-700 shadow-sm"
                    : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                )}
              >
                <Bold className="w-3 h-3" />
                <span>عريض (Bold)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Color Palette */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-stone-700 block">لون الملصق والنص:</label>
          <div className="grid grid-cols-6 gap-1.5">
            {colors.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColor(c.id)}
                className={cn(
                  "py-2 px-1 rounded-xl text-xs font-bold border-2 transition-all flex items-center justify-center cursor-pointer",
                  c.bgClass,
                  color === c.id
                    ? "ring-2 ring-stone-900 border-white scale-105 shadow-md"
                    : "border-transparent opacity-85 hover:opacity-100"
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex items-center gap-2">
          <Button type="submit" variant="primary" size="md" className="flex-1 font-bold">
            <StickyNote className="w-4 h-4 ml-1" />
            {existingAnnotation ? "حفظ التعديلات" : "إضافة النص للبترون"}
          </Button>
          <Button type="button" variant="outline" size="md" onClick={onClose}>
            إلغاء
          </Button>
        </div>
      </form>
    </Modal>
  );
}
