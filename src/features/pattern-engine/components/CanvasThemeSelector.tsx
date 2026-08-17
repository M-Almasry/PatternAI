"use client";

import React from "react";
import { cn } from "@/shared/utils/cn";
import { Palette } from "lucide-react";

export type CanvasTheme = "atelier" | "blueprint" | "dark";

export interface CanvasThemeSelectorProps {
  theme: CanvasTheme;
  onChange: (theme: CanvasTheme) => void;
}

export function CanvasThemeSelector({ theme, onChange }: CanvasThemeSelectorProps) {
  const themes: Array<{ id: CanvasTheme; label: string; previewBg: string; border: string }> = [
    {
      id: "atelier",
      label: "ورق التفصيل الحرفي",
      previewBg: "bg-[#fbf9f6] text-stone-900",
      border: "border-stone-300",
    },
    {
      id: "blueprint",
      label: "مخطط هندسي (Blueprint)",
      previewBg: "bg-[#0b1b36] text-cyan-200",
      border: "border-cyan-500",
    },
    {
      id: "dark",
      label: "استوديو CAD مظلم",
      previewBg: "bg-[#18181b] text-teal-300",
      border: "border-teal-500",
    },
  ];

  return (
    <div className="flex items-center gap-1 bg-stone-900/90 backdrop-blur-md p-1 rounded-2xl border border-stone-700/80 shadow-lg text-xs">
      <div className="flex items-center gap-1 text-stone-400 px-2 font-bold select-none hidden sm:flex">
        <Palette className="w-3.5 h-3.5 text-amber-400" />
        <span>المظهر:</span>
      </div>

      {themes.map((t) => {
        const isSelected = theme === t.id;

        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            className={cn(
              "px-2.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 select-none min-h-[36px]",
              isSelected
                ? "bg-stone-800 text-white shadow-sm ring-1 ring-stone-600"
                : "text-stone-400 hover:text-stone-200 hover:bg-stone-800/50"
            )}
            title={t.label}
          >
            <span className={cn("w-3 h-3 rounded-full border shrink-0", t.previewBg, t.border)} />
            <span className="text-[11px]">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
