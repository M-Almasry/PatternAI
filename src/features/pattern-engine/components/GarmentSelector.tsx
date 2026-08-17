"use client";

import React, { useState } from "react";
import type { GarmentType } from "../types";
import { cn } from "@/shared/utils/cn";
import { Sparkles, Check } from "lucide-react";

export interface GarmentSelectorProps {
  value: GarmentType;
  onChange: (type: GarmentType) => void;
  onApplyStandardSize?: (sizeCode: string) => void;
}

export type GarmentCategory =
  | "all"
  | "dresses"
  | "skirts"
  | "abayas"
  | "tops"
  | "pants"
  | "sleeves";

export interface GarmentOption {
  id: GarmentType;
  title: string;
  subtitle: string;
  category: GarmentCategory;
  categoryLabel: string;
  piecesCount: number;
  difficulty: "سهل" | "متوسط" | "متقدم";
  svgType:
    | "a-line"
    | "fitted"
    | "mermaid"
    | "empire"
    | "bodice"
    | "skirt"
    | "circle-skirt"
    | "jacket"
    | "abaya"
    | "pants"
    | "sleeve";
}

const GARMENT_OPTIONS: GarmentOption[] = [
  {
    id: "a-line-dress",
    title: "فستان إيفازيه واسع",
    subtitle: "A-Line Dress Block",
    category: "dresses",
    categoryLabel: "فساتين",
    piecesCount: 2,
    difficulty: "سهل",
    svgType: "a-line",
  },
  {
    id: "fitted-dress",
    title: "فستان مجسم مخصر",
    subtitle: "Fitted Sheath Dress",
    category: "dresses",
    categoryLabel: "فساتين",
    piecesCount: 2,
    difficulty: "متوسط",
    svgType: "fitted",
  },
  {
    id: "mermaid-dress",
    title: "فستان حورية البحر",
    subtitle: "Mermaid Trumpet Dress",
    category: "dresses",
    categoryLabel: "فساتين",
    piecesCount: 2,
    difficulty: "متقدم",
    svgType: "mermaid",
  },
  {
    id: "empire-dress",
    title: "فستان إمبير رومانسي",
    subtitle: "Empire Waist Dress",
    category: "dresses",
    categoryLabel: "فساتين",
    piecesCount: 3,
    difficulty: "متوسط",
    svgType: "empire",
  },
  {
    id: "bodice-block",
    title: "كورساج بلوزة وجذع",
    subtitle: "Torso Bodice Block",
    category: "tops",
    categoryLabel: "بلوزات وجاكيتات",
    piecesCount: 2,
    difficulty: "متوسط",
    svgType: "bodice",
  },
  {
    id: "basic-skirt",
    title: "تنورة أساسية وإيفازيه",
    subtitle: "Straight / A-Line Skirt",
    category: "skirts",
    categoryLabel: "تنانير",
    piecesCount: 2,
    difficulty: "سهل",
    svgType: "skirt",
  },
  {
    id: "circle-skirt",
    title: "تنورة كلوش دائرية",
    subtitle: "Circle / Full Skirt",
    category: "skirts",
    categoryLabel: "تنانير",
    piecesCount: 2,
    difficulty: "سهل",
    svgType: "circle-skirt",
  },
  {
    id: "jacket-block",
    title: "جاكيت وبليزر مفصل",
    subtitle: "Tailored Jacket Block",
    category: "tops",
    categoryLabel: "بلوزات وجاكيتات",
    piecesCount: 3,
    difficulty: "متقدم",
    svgType: "jacket",
  },
  {
    id: "abaya-kaftan",
    title: "عباية وقفطان خليجي",
    subtitle: "Abaya & Kaftan Sloper",
    category: "abayas",
    categoryLabel: "عبايات ومناسبات",
    piecesCount: 2,
    difficulty: "سهل",
    svgType: "abaya",
  },
  {
    id: "womens-trouser",
    title: "بنطلون نسائي كلاسيكي",
    subtitle: "Pants & Trousers Block",
    category: "pants",
    categoryLabel: "بناطيل",
    piecesCount: 2,
    difficulty: "متقدم",
    svgType: "pants",
  },
  {
    id: "basic-sleeve",
    title: "أكمام (مستقيم / منفوخ / راغلان)",
    subtitle: "Sleeve Block Variants",
    category: "sleeves",
    categoryLabel: "أكمام",
    piecesCount: 2,
    difficulty: "متوسط",
    svgType: "sleeve",
  },
];

export const STANDARD_SIZES = [
  { code: "36", name: "S (36)", bust: 84, waist: 66, hips: 90, shoulder: 38, backLength: 40 },
  { code: "38", name: "M (38)", bust: 88, waist: 70, hips: 94, shoulder: 39, backLength: 40.5 },
  { code: "40", name: "L (40)", bust: 92, waist: 74, hips: 98, shoulder: 40, backLength: 41 },
  { code: "42", name: "XL (42)", bust: 96, waist: 78, hips: 102, shoulder: 41, backLength: 41.5 },
  { code: "44", name: "2XL (44)", bust: 102, waist: 84, hips: 108, shoulder: 42, backLength: 42 },
  { code: "46", name: "3XL (46)", bust: 108, waist: 90, hips: 114, shoulder: 43, backLength: 42.5 },
  { code: "48", name: "4XL (48)", bust: 114, waist: 96, hips: 120, shoulder: 44, backLength: 43 },
  { code: "50", name: "5XL (50)", bust: 120, waist: 102, hips: 126, shoulder: 45, backLength: 43.5 },
];

function GarmentVectorIcon({ type, isSelected }: { type: GarmentOption["svgType"]; isSelected: boolean }) {
  const strokeClass = isSelected ? "stroke-teal-800" : "stroke-stone-700";
  const fillClass = isSelected ? "fill-teal-50" : "fill-stone-100";

  switch (type) {
    case "a-line":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" strokeWidth="1.75">
          <path
            d="M9 3L6 8L3 21H21L18 8L15 3C15 4.5 9 4.5 9 3Z"
            className={cn(strokeClass, fillClass)}
            strokeLinejoin="round"
          />
          <path d="M12 4V8" className={strokeClass} strokeLinecap="round" />
        </svg>
      );
    case "fitted":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" strokeWidth="1.75">
          <path
            d="M8 3L6 8C7 11 7 13 5 21H19C17 13 17 11 18 8L16 3C16 4.5 8 4.5 8 3Z"
            className={cn(strokeClass, fillClass)}
            strokeLinejoin="round"
          />
          <path d="M9 12H15" className={strokeClass} strokeLinecap="round" />
        </svg>
      );
    case "mermaid":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" strokeWidth="1.75">
          <path
            d="M8 3L6 7C7 10 7 12 5 15C7 16 8 18 3 21H21C16 18 17 16 19 15C17 12 17 10 18 7L16 3C16 4 8 4 8 3Z"
            className={cn(strokeClass, fillClass)}
            strokeLinejoin="round"
          />
        </svg>
      );
    case "empire":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" strokeWidth="1.75">
          <path
            d="M8 3L6 8H18L16 3C16 4.5 8 4.5 8 3Z"
            className={cn(strokeClass, fillClass)}
            strokeLinejoin="round"
          />
          <path
            d="M6 8L3 21H21L18 8"
            className={cn(strokeClass, fillClass)}
            strokeLinejoin="round"
          />
          <line x1="6" y1="8" x2="18" y2="8" className={strokeClass} strokeWidth="2" />
        </svg>
      );
    case "bodice":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" strokeWidth="1.75">
          <path
            d="M8 4L5 9L7 17H17L19 9L16 4C16 5.5 8 5.5 8 4Z"
            className={cn(strokeClass, fillClass)}
            strokeLinejoin="round"
          />
          <path d="M12 5V17" className={strokeClass} strokeDasharray="2 2" />
        </svg>
      );
    case "skirt":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" strokeWidth="1.75">
          <path
            d="M7 5H17L20 20H4L7 5Z"
            className={cn(strokeClass, fillClass)}
            strokeLinejoin="round"
          />
          <path d="M10 5V9M14 5V9" className={strokeClass} strokeLinecap="round" />
        </svg>
      );
    case "circle-skirt":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" strokeWidth="1.75">
          <path
            d="M8 5H16L22 20C17 21.5 7 21.5 2 20L8 5Z"
            className={cn(strokeClass, fillClass)}
            strokeLinejoin="round"
          />
        </svg>
      );
    case "jacket":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" strokeWidth="1.75">
          <path
            d="M7 4L3 9L6 20H18L21 9L17 4L12 8L7 4Z"
            className={cn(strokeClass, fillClass)}
            strokeLinejoin="round"
          />
          <path d="M12 8V20" className={strokeClass} strokeLinecap="round" />
        </svg>
      );
    case "abaya":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" strokeWidth="1.75">
          <path
            d="M9 3L3 10L6 22H18L21 10L15 3C15 4.5 9 4.5 9 3Z"
            className={cn(strokeClass, fillClass)}
            strokeLinejoin="round"
          />
          <path d="M12 4V22" className={strokeClass} strokeLinecap="round" />
        </svg>
      );
    case "pants":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" strokeWidth="1.75">
          <path
            d="M6 4H18L19 21H14L12 12L10 21H5L6 4Z"
            className={cn(strokeClass, fillClass)}
            strokeLinejoin="round"
          />
        </svg>
      );
    case "sleeve":
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" strokeWidth="1.75">
          <path
            d="M6 5C6 3 18 3 18 5L20 20H4L6 5Z"
            className={cn(strokeClass, fillClass)}
            strokeLinejoin="round"
          />
          <path d="M12 4V20" className={strokeClass} strokeDasharray="2 2" />
        </svg>
      );
  }
}

export function GarmentSelector({
  value,
  onChange,
  onApplyStandardSize,
}: GarmentSelectorProps) {
  const [activeCategory, setActiveCategory] = useState<GarmentCategory>("all");

  const categories: { id: GarmentCategory; label: string }[] = [
    { id: "all", label: "جميع الموديلات (11)" },
    { id: "dresses", label: "فساتين (4)" },
    { id: "skirts", label: "تنانير (2)" },
    { id: "abayas", label: "عبايات (1)" },
    { id: "tops", label: "بلوزات وجاكيتات (2)" },
    { id: "pants", label: "بناطيل (1)" },
    { id: "sleeves", label: "أكمام (1)" },
  ];

  const filteredGarments =
    activeCategory === "all"
      ? GARMENT_OPTIONS
      : GARMENT_OPTIONS.filter((g) => g.category === activeCategory);

  return (
    <div className="space-y-3">
      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all select-none min-h-[38px] cursor-pointer",
              activeCategory === cat.id
                ? "bg-teal-800 text-white shadow-sm"
                : "bg-stone-100 text-stone-700 hover:bg-stone-200"
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Garment Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
        {filteredGarments.map((garment) => {
          const isSelected = value === garment.id;

          return (
            <button
              key={garment.id}
              type="button"
              onClick={() => onChange(garment.id)}
              className={cn(
                "group relative p-3 rounded-2xl border-2 transition-all duration-200 text-right flex flex-col justify-between min-h-[105px] select-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-700/50",
                isSelected
                  ? "bg-teal-50/60 border-teal-700 shadow-md ring-2 ring-teal-600/20"
                  : "bg-white border-stone-200 hover:border-teal-300 hover:bg-stone-50/80 shadow-xs"
              )}
            >
              {/* Top Row: SVG Vector Icon & Piece Badge */}
              <div className="flex items-center justify-between w-full mb-1.5">
                <div
                  className={cn(
                    "p-1.5 rounded-xl transition-transform group-hover:scale-110",
                    isSelected ? "bg-teal-100/90" : "bg-stone-100"
                  )}
                >
                  <GarmentVectorIcon type={garment.svgType} isSelected={isSelected} />
                </div>

                <div className="flex items-center gap-1">
                  <span
                    className={cn(
                      "text-[10px] font-mono px-2 py-0.5 rounded-full font-bold",
                      isSelected
                        ? "bg-teal-800 text-white"
                        : "bg-stone-100 text-stone-600"
                    )}
                  >
                    {garment.piecesCount} قطع
                  </span>

                  {isSelected && (
                    <span className="w-4 h-4 rounded-full bg-teal-700 text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
              </div>

              {/* Title & Subtitle */}
              <div className="mt-1">
                <h4
                  className={cn(
                    "text-xs font-black line-clamp-1 leading-snug",
                    isSelected ? "text-teal-950" : "text-stone-900"
                  )}
                >
                  {garment.title}
                </h4>
                <p className="text-[10px] text-stone-400 font-mono truncate">
                  {garment.subtitle}
                </p>
              </div>

              {/* Bottom active pill */}
              {isSelected && (
                <div className="absolute bottom-0 left-3 right-3 h-1 bg-teal-700 rounded-t-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Quick Standard Sizing Presets Bar */}
      {onApplyStandardSize && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-gradient-to-r from-stone-100 via-teal-50/40 to-stone-100 rounded-2xl border border-stone-200 text-xs">
          <div className="flex items-center gap-2 text-stone-800 font-bold px-1">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span>مقاسات قياسية جاهزة (EU Standard Sizing):</span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-none">
            {STANDARD_SIZES.map((sz) => (
              <button
                key={sz.code}
                type="button"
                onClick={() => onApplyStandardSize(sz.code)}
                className="px-3 py-1.5 text-xs font-mono font-bold rounded-xl bg-white border border-stone-300 text-stone-800 hover:bg-teal-700 hover:text-white hover:border-teal-700 active:scale-95 transition-all shadow-xs min-h-[36px] cursor-pointer"
                title={`تطبيق مقاس ${sz.name}: صدر ${sz.bust} سم / خصر ${sz.waist} سم / ورك ${sz.hips} سم / كتف ${sz.shoulder} سم`}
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
