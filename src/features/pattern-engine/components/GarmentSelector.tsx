"use client";

import React from "react";
import type { GarmentType } from "../types";
import { cn } from "@/shared/utils/cn";
import { Sparkles } from "lucide-react";

export interface GarmentSelectorProps {
  value: GarmentType;
  onChange: (type: GarmentType) => void;
  onApplyStandardSize?: (sizeCode: string) => void;
}

export interface GarmentOption {
  id: GarmentType;
  title: string;
  subtitle: string;
  category: string;
  iconSvg: string;
  piecesCount: number;
}

const GARMENT_OPTIONS: GarmentOption[] = [
  {
    id: "a-line-dress",
    title: "فستان إيفازيه واسع",
    subtitle: "A-Line Dress Block",
    category: "فساتين",
    piecesCount: 2,
    iconSvg: "👗",
  },
  {
    id: "fitted-dress",
    title: "فستان مجسم مخصر",
    subtitle: "Fitted Sheath Dress",
    category: "فساتين",
    piecesCount: 2,
    iconSvg: "🥻",
  },
  {
    id: "mermaid-dress",
    title: "فستان حورية البحر",
    subtitle: "Mermaid Trumpet Dress",
    category: "فساتين",
    piecesCount: 2,
    iconSvg: "🧜‍♀️",
  },
  {
    id: "empire-dress",
    title: "فستان إمبير رومانسي",
    subtitle: "Empire Waist Dress",
    category: "فساتين",
    piecesCount: 3,
    iconSvg: "👑",
  },
  {
    id: "bodice-block",
    title: "كورساج بلوزة وجذع",
    subtitle: "Torso Bodice Block",
    category: "بلوزات وصدريات",
    piecesCount: 2,
    iconSvg: "👚",
  },
  {
    id: "basic-skirt",
    title: "تنورة أساسية وكلوش",
    subtitle: "Straight / A-Line Skirt",
    category: "تنانير",
    piecesCount: 2,
    iconSvg: "🩱",
  },
  {
    id: "circle-skirt",
    title: "تنورة كلوش دائرية",
    subtitle: "Circle / Full Skirt",
    category: "تنانير",
    piecesCount: 2,
    iconSvg: "🌸",
  },
  {
    id: "jacket-block",
    title: "جاكيت وبليزر مفصل",
    subtitle: "Tailored Jacket Block",
    category: "جاكيتات",
    piecesCount: 3,
    iconSvg: "🧥",
  },
  {
    id: "abaya-kaftan",
    title: "عباية وقفطان خليجي",
    subtitle: "Abaya & Kaftan Sloper",
    category: "عبايات ومناسبات",
    piecesCount: 2,
    iconSvg: "👘",
  },
  {
    id: "womens-trouser",
    title: "بنطلون نسائي كلاسيكي",
    subtitle: "Pants & Trousers Block",
    category: "بناطيل",
    piecesCount: 2,
    iconSvg: "👖",
  },
  {
    id: "basic-sleeve",
    title: "أكمام (أساسي / بيشوب / راغلان)",
    subtitle: "Sleeve Block Variants",
    category: "أكمام",
    piecesCount: 2,
    iconSvg: "🧤",
  },
];

export const STANDARD_SIZES = [
  { code: "36", name: "S (36)", bust: 84, waist: 66, hips: 90, shoulder: 38, backLength: 40 },
  { code: "38", name: "M (38)", bust: 88, waist: 70, hips: 94, shoulder: 39, backLength: 40.5 },
  { code: "40", name: "L (40)", bust: 92, waist: 74, hips: 98, shoulder: 40, backLength: 41 },
  { code: "42", name: "XL (42)", bust: 96, waist: 78, hips: 102, shoulder: 41, backLength: 41.5 },
  { code: "44", name: "2XL (44)", bust: 102, waist: 84, hips: 108, shoulder: 42, backLength: 42 },
  { code: "46", name: "3XL (46)", bust: 108, waist: 90, hips: 114, shoulder: 43, backLength: 42.5 },
];

export function GarmentSelector({
  value,
  onChange,
  onApplyStandardSize,
}: GarmentSelectorProps) {
  return (
    <div className="space-y-3">
      {/* Garment Grid Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {GARMENT_OPTIONS.map((garment) => {
          const isSelected = value === garment.id;

          return (
            <button
              key={garment.id}
              type="button"
              onClick={() => onChange(garment.id)}
              className={cn(
                "group relative p-3 rounded-2xl border-2 transition-all duration-200 text-right flex flex-col justify-between min-h-[90px] select-none",
                isSelected
                  ? "bg-white border-teal-600 shadow-md ring-2 ring-teal-500/20"
                  : "bg-white/80 border-stone-200 hover:border-stone-300 hover:bg-stone-50"
              )}
            >
              {/* Top Row: Icon & Piece Badge */}
              <div className="flex items-center justify-between w-full mb-1">
                <span className="text-xl group-hover:scale-110 transition-transform">
                  {garment.iconSvg}
                </span>
                <span
                  className={cn(
                    "text-[10px] font-mono px-2 py-0.5 rounded-full font-bold",
                    isSelected
                      ? "bg-teal-100 text-teal-800"
                      : "bg-stone-100 text-stone-500"
                  )}
                >
                  {garment.piecesCount} قطع
                </span>
              </div>

              {/* Title & Subtitle */}
              <div>
                <h4
                  className={cn(
                    "text-xs font-black line-clamp-1 leading-snug",
                    isSelected ? "text-teal-950" : "text-stone-800"
                  )}
                >
                  {garment.title}
                </h4>
                <p className="text-[10px] text-stone-400 font-mono truncate">
                  {garment.subtitle}
                </p>
              </div>

              {/* Active Indicator Bar */}
              {isSelected && (
                <div className="absolute bottom-0 left-3 right-3 h-1 bg-teal-600 rounded-t-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Quick Standard Sizing Presets Bar */}
      {onApplyStandardSize && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-stone-100/90 rounded-2xl border border-stone-200 text-xs">
          <div className="flex items-center gap-1.5 text-stone-700 font-bold px-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>مقاسات قياسية سريعة (EU):</span>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto py-0.5">
            {STANDARD_SIZES.map((sz) => (
              <button
                key={sz.code}
                type="button"
                onClick={() => onApplyStandardSize(sz.code)}
                className="px-2.5 py-1 text-xs font-mono font-bold rounded-xl bg-white border border-stone-200 text-stone-700 hover:bg-teal-50 hover:text-teal-800 hover:border-teal-300 active:scale-95 transition-all shadow-sm"
                title={`تطبيق مقاس ${sz.name}: صدر ${sz.bust} سم / خصر ${sz.waist} سم / ورك ${sz.hips} سم`}
              >
                {sz.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
