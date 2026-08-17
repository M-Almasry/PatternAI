"use client";

import React from "react";
import type { GarmentType } from "../types";
import { cn } from "@/shared/utils/cn";

export type MeasurementFieldKey =
  | "bust"
  | "waist"
  | "hips"
  | "shoulder"
  | "backLength"
  | "skirtLength"
  | "dressLength"
  | "sleeveLength"
  | "armCircumference"
  | "wristCircumference"
  | "trouserLength"
  | "crotchDepth"
  | "trouserHemWidth"
  | "abayaLength"
  | "abayaFlareWidth"
  | "flareAngle"
  | "underBust"
  | "kneeDepth"
  | "flareWidth"
  | "jacketLength"
  | "lapelWidth"
  | "circleType"
  | null;

export interface MeasurementVisualGuideProps {
  garmentType: GarmentType;
  activeField: MeasurementFieldKey;
  className?: string;
}

export function MeasurementVisualGuide({
  garmentType,
  activeField,
  className,
}: MeasurementVisualGuideProps) {
  const getFieldDescription = (field: MeasurementFieldKey): { title: string; hint: string } => {
    switch (field) {
      case "bust":
        return {
          title: "محيط الصدر (Bust)",
          hint: "يمر شريط القياس أفقياً فوق أبرز نقطة في الصدر وتحت الإبطين.",
        };
      case "waist":
        return {
          title: "محيط الخصر (Waist)",
          hint: "أضيق منطقة في الجذع، عادة فوق السرة بحوالي 2-3 سم.",
        };
      case "hips":
        return {
          title: "محيط الأرداف (Hips)",
          hint: "أعرض منطقة حول الوركين والمؤخرة مع الحفاظ على استواء الشريط.",
        };
      case "shoulder":
        return {
          title: "عرض الكتفين (Shoulders)",
          hint: "المسافة الخلفية من عظمة الكتف الأيمن إلى عظمة الكتف الأيسر.",
        };
      case "backLength":
        return {
          title: "طول الظهر (Back Length)",
          hint: "من الفقرة البارزة أسفل الرقبة نزولاً إلى خط الخصر الطبيعي.",
        };
      case "skirtLength":
        return {
          title: "طول التنورة (Skirt Length)",
          hint: "من خط الخصر نزولاً إلى المستوى المطلوب (فوق/تحت الركبة أو أرضي).",
        };
      case "dressLength":
        return {
          title: "طول الفستان (Dress Length)",
          hint: "من أعلى نقطة في الكتف بمحاذاة الرقبة مروراً بالصدر حتى الحافة السفلية.",
        };
      case "sleeveLength":
        return {
          title: "طول الكم (Sleeve Length)",
          hint: "من عظمة الكتف نزولاً عبر الكوع المثني قليلاً حتى عظمة الرسغ.",
        };
      case "armCircumference":
        return {
          title: "دوران العضلة (Arm Circumference)",
          hint: "أعرض نقطة في عضلة الذراع العلوية أثناء استرخاء اليد.",
        };
      case "wristCircumference":
        return {
          title: "محيط المعصم (Wrist)",
          hint: "حول عظمة الرسغ مع إضافة 1-2 سم لسهولة ارتداء وخلع الكم.",
        };
      case "trouserLength":
        return {
          title: "طول البنطلون (Trouser Length)",
          hint: "من خط الخصر الجانبي نزولاً بمحاذاة الكاحل حتى مستوى الحذاء المطلوب.",
        };
      case "crotchDepth":
        return {
          title: "عمق الحجر / السرج (Crotch Depth)",
          hint: "يقاس أثناء الجلوس على كرسي صلب، من الخصر الجانبي إلى سطح الكرسي.",
        };
      case "trouserHemWidth":
        return {
          title: "اتساع فتحة البنطلون (Hem Width)",
          hint: "محيط أو عرض فتحة الساق السفلية حسب الستايل (ضيق / مستقيم / واسع).",
        };
      case "abayaLength":
        return {
          title: "طول العباية (Abaya Length)",
          hint: "من أعلى نقطة في الكتف نزولاً حتى الحذاء أو الأرض.",
        };
      case "abayaFlareWidth":
      case "flareWidth":
        return {
          title: "اتساع الكلوش السفلي (Flare Width)",
          hint: "عرض الذيل السفلي للقطعة لإعطاء حجم الكلوش والتوسع المطلوب.",
        };
      case "underBust":
        return {
          title: "محيط تحت الصدر (Underbust)",
          hint: "شريط القياس يمر مباشرة تحت قاعدة الثديين، وهو خط ارتكاز قصة الإمبير.",
        };
      case "kneeDepth":
        return {
          title: "مستوى تضييق الركبة (Knee Depth)",
          hint: "المسافة من خط الخصر حتى نقطة التضييق فوق الركبة قبل بداية الكلوش بحورية البحر.",
        };
      case "jacketLength":
        return {
          title: "طول الجاكيت / البليزر",
          hint: "من أعلى الكتف عند الرقبة نزولاً حتى الورك أو المستوى المرغوب للجاكيت.",
        };
      case "lapelWidth":
        return {
          title: "عرض طية الياقة (Lapel Width)",
          hint: "عرض دوران كسر ياقة البليزر (بين 7 و 10 سم حسب الموديل).",
        };
      default:
        return {
          title: "دليل القياسات الهندسي",
          hint: "انقري على أي حقل قياس لتسليط الضوء على موقعه التشريحي وكيفية أخذه بدقة.",
        };
    }
  };

  const info = getFieldDescription(activeField);

  return (
    <div
      className={cn(
        "bg-stone-900 text-stone-100 rounded-2xl p-3 border border-stone-800 shadow-md flex flex-col justify-between select-none relative overflow-hidden shrink-0",
        className
      )}
    >
      {/* Subtle Background Glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/10 rounded-full blur-xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-1.5 mb-1">
        <span className="text-xs font-bold text-teal-400 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping" />
          <span>المانيكان الإرشادي الحي</span>
        </span>
        <span className="text-[10px] font-mono text-stone-400 uppercase tracking-wider">
          {garmentType}
        </span>
      </div>

      {/* Center Visual Mannequin SVG */}
      <div className="relative w-full h-32 flex items-center justify-center my-0.5">
        <svg
          viewBox="0 0 160 220"
          className="w-full h-full max-h-32 stroke-current"
          fill="none"
        >
          {/* Base Mannequin Silhouette */}
          <g className="text-stone-700" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {/* Head / Neck */}
            <path d="M 80 15 C 85 15, 88 18, 88 24 C 88 28, 85 32, 80 32 C 75 32, 72 28, 72 24 C 72 18, 75 15, 80 15 Z" />
            <path d="M 76 32 L 76 40 M 84 32 L 84 40" />

            {/* Shoulders & Torso */}
            <path d="M 76 40 L 46 48 C 42 54, 44 68, 48 85 L 56 102 C 58 112, 60 120, 54 135 L 48 205 M 84 40 L 114 48 C 118 54, 116 68, 112 85 L 104 102 C 102 112, 100 120, 106 135 L 112 205" />

            {/* Center Line & Waist Curve */}
            <path d="M 80 40 L 80 205" strokeDasharray="3 3" strokeWidth="1" />
            <path d="M 56 102 Q 80 106 104 102" strokeWidth="1.2" />

            {/* Arms */}
            <path d="M 46 48 L 32 95 L 26 135 M 114 48 L 128 95 L 134 135" strokeWidth="1.5" />

            {/* Legs division */}
            <path d="M 80 135 L 80 205" strokeWidth="1.2" />
          </g>

          {/* DYNAMIC ANATOMICAL HIGHLIGHT OVERLAYS */}

          {/* Shoulders */}
          <g
            className={cn(
              "transition-all duration-300",
              activeField === "shoulder" ? "opacity-100 scale-105" : "opacity-0"
            )}
          >
            <line x1="46" y1="48" x2="114" y2="48" stroke="#2dd4bf" strokeWidth="3.5" strokeDasharray="4 2" />
            <circle cx="46" cy="48" r="3.5" fill="#2dd4bf" />
            <circle cx="114" cy="48" r="3.5" fill="#2dd4bf" />
          </g>

          {/* Bust */}
          <g
            className={cn(
              "transition-all duration-300",
              activeField === "bust" ? "opacity-100" : "opacity-0"
            )}
          >
            <path d="M 48 74 Q 80 80 112 74" stroke="#f59e0b" strokeWidth="3.5" />
            <circle cx="48" cy="74" r="3.5" fill="#f59e0b" />
            <circle cx="112" cy="74" r="3.5" fill="#f59e0b" />
          </g>

          {/* Waist */}
          <g
            className={cn(
              "transition-all duration-300",
              activeField === "waist" ? "opacity-100" : "opacity-0"
            )}
          >
            <path d="M 56 102 Q 80 107 104 102" stroke="#2dd4bf" strokeWidth="4" />
            <circle cx="56" cy="102" r="3.5" fill="#2dd4bf" />
            <circle cx="104" cy="102" r="3.5" fill="#2dd4bf" />
          </g>

          {/* Hips */}
          <g
            className={cn(
              "transition-all duration-300",
              activeField === "hips" ? "opacity-100" : "opacity-0"
            )}
          >
            <path d="M 52 126 Q 80 132 108 126" stroke="#f59e0b" strokeWidth="4" />
            <circle cx="52" cy="126" r="3.5" fill="#f59e0b" />
            <circle cx="108" cy="126" r="3.5" fill="#f59e0b" />
          </g>

          {/* Back Length */}
          <g
            className={cn(
              "transition-all duration-300",
              activeField === "backLength" ? "opacity-100" : "opacity-0"
            )}
          >
            <line x1="80" y1="40" x2="80" y2="102" stroke="#38bdf8" strokeWidth="3.5" />
            <circle cx="80" cy="40" r="3" fill="#38bdf8" />
            <circle cx="80" cy="102" r="3" fill="#38bdf8" />
          </g>

          {/* Skirt Length / Dress Length */}
          <g
            className={cn(
              "transition-all duration-300",
              activeField === "skirtLength" || activeField === "dressLength" || activeField === "abayaLength"
                ? "opacity-100"
                : "opacity-0"
            )}
          >
            <line
              x1="38"
              y1={activeField === "skirtLength" ? 102 : 48}
              x2="38"
              y2="195"
              stroke="#a855f7"
              strokeWidth="3"
              strokeDasharray="4 2"
            />
            <circle cx="38" cy={activeField === "skirtLength" ? 102 : 48} r="3" fill="#a855f7" />
            <circle cx="38" cy="195" r="3" fill="#a855f7" />
          </g>

          {/* Sleeve & Wrist & Arm */}
          <g
            className={cn(
              "transition-all duration-300",
              activeField === "sleeveLength" || activeField === "armCircumference" || activeField === "wristCircumference"
                ? "opacity-100"
                : "opacity-0"
            )}
          >
            <line x1="114" y1="48" x2="134" y2="135" stroke="#f43f5e" strokeWidth="3.5" />
            {activeField === "armCircumference" && (
              <circle cx="121" cy="72" r="6" fill="none" stroke="#f43f5e" strokeWidth="2.5" />
            )}
            {activeField === "wristCircumference" && (
              <circle cx="134" cy="135" r="5" fill="#f43f5e" />
            )}
          </g>

          {/* Trouser & Crotch */}
          <g
            className={cn(
              "transition-all duration-300",
              activeField === "trouserLength" || activeField === "crotchDepth" || activeField === "trouserHemWidth"
                ? "opacity-100"
                : "opacity-0"
            )}
          >
            {activeField === "crotchDepth" ? (
              <line x1="80" y1="102" x2="80" y2="135" stroke="#ec4899" strokeWidth="4" />
            ) : (
              <line x1="114" y1="102" x2="114" y2="200" stroke="#ec4899" strokeWidth="3.5" />
            )}
          </g>
        </svg>
      </div>

      {/* Bottom Informative Callout */}
      <div className="bg-stone-800/80 rounded-2xl p-2.5 border border-stone-700/70 text-right">
        <h5 className="text-xs font-bold text-teal-300 mb-0.5">{info.title}</h5>
        <p className="text-[11px] text-stone-300 leading-relaxed">{info.hint}</p>
      </div>
    </div>
  );
}
