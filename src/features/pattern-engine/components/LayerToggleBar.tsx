"use client";

import React from "react";
import type { SvgLayerVisibility } from "../types";
import { Scissors, Compass, Grid, Tag, Box, Ruler, Check } from "lucide-react";
import { cn } from "@/shared/utils/cn";

export interface LayerToggleBarProps {
  visibility: SvgLayerVisibility;
  onChange: (visibility: SvgLayerVisibility) => void;
}

export function LayerToggleBar({ visibility, onChange }: LayerToggleBarProps) {
  const toggleLayer = (key: keyof SvgLayerVisibility) => {
    onChange({
      ...visibility,
      [key]: !visibility[key],
    });
  };

  const layers: Array<{
    key: keyof SvgLayerVisibility;
    label: string;
    icon: React.ReactNode;
    color: string;
  }> = [
    {
      key: "cutLines",
      label: "خطوط القص (Cut Lines)",
      icon: <Scissors className="w-4 h-4" />,
      color: "text-stone-900",
    },
    {
      key: "grainline",
      label: "اتجاه النسيج (Grainline)",
      icon: <Compass className="w-4 h-4" />,
      color: "text-teal-700",
    },
    {
      key: "labels",
      label: "أسماء القطع والتعليمات",
      icon: <Tag className="w-4 h-4" />,
      color: "text-stone-600",
    },
    {
      key: "dimensions",
      label: "أطوال الأضلاع (سم)",
      icon: <Ruler className="w-4 h-4" />,
      color: "text-indigo-600",
    },
    {
      key: "calibrationBox",
      label: "مربع المعايرة (5×5 سم)",
      icon: <Box className="w-4 h-4" />,
      color: "text-amber-600",
    },
    {
      key: "grid",
      label: "الشبكة الهندسية (Grid)",
      icon: <Grid className="w-4 h-4" />,
      color: "text-stone-400",
    },
  ];

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5 p-2 bg-stone-100/90 rounded-2xl border border-stone-200">
      {layers.map((layer) => {
        const isActive = !!visibility[layer.key];

        return (
          <button
            type="button"
            key={layer.key}
            onClick={() => toggleLayer(layer.key)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all min-h-[40px] select-none cursor-pointer",
              isActive
                ? "bg-white text-stone-900 shadow-sm border border-stone-200/80 font-bold"
                : "bg-transparent text-stone-500 hover:text-stone-800 hover:bg-white/50"
            )}
          >
            <span className={layer.color}>{layer.icon}</span>
            <span>{layer.label}</span>
            <span
              className={cn(
                "w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] shrink-0",
                isActive ? "bg-teal-700 text-white" : "bg-stone-200 text-transparent"
              )}
            >
              <Check className="w-2.5 h-2.5" />
            </span>
          </button>
        );
      })}
    </div>
  );
}
