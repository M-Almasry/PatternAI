"use client";

import React from "react";
import { Modal } from "@/shared/components/Modal";
import {
  Keyboard,
  MousePointer,
  ZoomIn,
  Maximize2,
  Move,
  Undo2,
  Redo2,
  Type,
} from "lucide-react";

export interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function KeyboardShortcutsModal({ isOpen, onClose }: KeyboardShortcutsModalProps) {
  const shortcuts = [
    {
      icon: <Undo2 className="w-4 h-4 text-amber-600" />,
      keys: ["Ctrl + Z"],
      description: "تراجع عن آخر تعديل في القياسات أو النصوص (Undo)",
    },
    {
      icon: <Redo2 className="w-4 h-4 text-teal-600" />,
      keys: ["Ctrl + Y", "Ctrl + Shift + Z"],
      description: "إعادة التقدم بالخطوة (Redo)",
    },
    {
      icon: <Type className="w-4 h-4 text-sky-600" />,
      keys: ["T"],
      description: "تفعيل أداة إضافة نص وملاحظة على البترون",
    },
    {
      icon: <ZoomIn className="w-4 h-4 text-teal-600" />,
      keys: ["+", "="],
      description: "تكبير الكانفاس (Zoom In)",
    },
    {
      icon: <ZoomIn className="w-4 h-4 text-teal-600" />,
      keys: ["-", "_"],
      description: "تصغير الكانفاس (Zoom Out)",
    },
    {
      icon: <Move className="w-4 h-4 text-amber-600" />,
      keys: ["0"],
      description: "ملاءمة حجم البترون مع الشاشة بالكامل (Fit to Screen)",
    },
    {
      icon: <Move className="w-4 h-4 text-amber-600" />,
      keys: ["1"],
      description: "عرض بمقياس 100% حقيقي بالحجم الطبيعي",
    },
    {
      icon: <Maximize2 className="w-4 h-4 text-sky-600" />,
      keys: ["F"],
      description: "التبديل إلى وضع ملء الشاشة (Fullscreen)",
    },
    {
      icon: <Keyboard className="w-4 h-4 text-indigo-600" />,
      keys: ["Space + سحب"],
      description: "تفعيل أداة اليد لتحريك وتصفح الكانفاس (Pan)",
    },
    {
      icon: <MousePointer className="w-4 h-4 text-rose-600" />,
      keys: ["قرص إصبعين"],
      description: "تكبير وتصغير سلس عبر لوحة اللمس (Trackpad Pinch)",
    },
    {
      icon: <MousePointer className="w-4 h-4 text-rose-600" />,
      keys: ["إصبعين سحب"],
      description: "تحريك وتصفح الكانفاس في جميع الاتجاهات بحرية",
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="اختصارات لوحة المفاتيح والتحكم الذكي"
      description="تحكم سريع وسلس في استوديو البترونات باستخدام لوحة المفاتيح والتتش باد"
      maxWidth="md"
    >
      <div className="space-y-3 text-right">
        <div className="grid grid-cols-1 gap-2">
          {shortcuts.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 border border-stone-200/80 hover:bg-stone-100/70 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-white border border-stone-200 shadow-sm">
                  {item.icon}
                </div>
                <span className="text-xs font-bold text-stone-800">{item.description}</span>
              </div>

              <div className="flex items-center gap-1">
                {item.keys.map((k, kIdx) => (
                  <kbd
                    key={kIdx}
                    className="px-2.5 py-1 text-xs font-mono font-bold bg-white text-stone-900 border border-stone-300 rounded-lg shadow-sm"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
