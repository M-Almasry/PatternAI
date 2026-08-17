"use client";

import React from "react";
import type { MeasurementKey } from "../types";
import { Sparkles, HelpCircle } from "lucide-react";

export interface InteractiveMannequinProps {
  activeKey?: MeasurementKey | null;
  onSelectKey?: (key: MeasurementKey) => void;
  values?: Partial<Record<MeasurementKey, number | null | undefined>>;
  unit?: string;
}

const MEASUREMENT_TIPS: Record<MeasurementKey, { title: string; tip: string; normalRange: string }> = {
  bust: {
    title: "محيط الصدر (Bust)",
    tip: "يمرر شريط القياس أفقياً تماماً حول أعلى وأبرز نقطة في الصدر مع ترك سنتيمتر واحد لراحة التنفس.",
    normalRange: "84 - 110 سم",
  },
  waist: {
    title: "محيط الخصر (Waist)",
    tip: "يمرر الشريط حول أنحف منطقة في الجذع (فوق السرة بحوالي 2-3 سم) أثناء الوقوف باسترخاء دون شد البطن.",
    normalRange: "64 - 95 سم",
  },
  hips: {
    title: "محيط الأرداف / الورك (Hips)",
    tip: "يمرر الشريط حول أبرز وأعرض منطقة في الأرداف بمحاذاة أفقية متوازية مع الأرض.",
    normalRange: "90 - 120 سم",
  },
  shoulderWidth: {
    title: "عرض الكتفين (Shoulder Width)",
    tip: "يقاس من عظمة الكتف الأيمن إلى عظمة الكتف الأيسر مروراً بأسفل الرقبة من الخلف.",
    normalRange: "36 - 44 سم",
  },
  neckCircumference: {
    title: "محيط الرقبة (Neck)",
    tip: "يقاس حول قاعدة الرقبة تماماً حيث يلتقي العنق بالكتف.",
    normalRange: "34 - 42 سم",
  },
  frontWaistLength: {
    title: "طول الصدر للأمام (Front Waist Length)",
    tip: "من نقطة التقاء الرقبة بالكتف نزولاً فوق بروز الصدر مباشرة حتى خط الخصر.",
    normalRange: "40 - 48 سم",
  },
  backLength: {
    title: "طول الظهر (Back Length)",
    tip: "من الفقرة البارزة في أسفل الرقبة من الخلف نزولاً على العمود الفقري حتى خط الخصر.",
    normalRange: "38 - 45 سم",
  },
  bustHeight: {
    title: "ارتفاع الصدر (Bust Height)",
    tip: "من أعلى نقطة في الكتف عند الرقبة نزولاً رأسياً حتى أعلى بروز للصدر.",
    normalRange: "24 - 32 سم",
  },
  bustDistance: {
    title: "المسافة بين نقطتي الصدر (Bust Distance)",
    tip: "المسافة الأفقية المباشرة بين حلمتي/بروزي الصدر، وتفيد في تحديد موضع البنس بدقة.",
    normalRange: "17 - 23 سم",
  },
  sleeveLength: {
    title: "طول الكم (Sleeve Length)",
    tip: "من عظمة الكتف نزولاً مع ثني الكوع قليلاً حتى عظمة المعصم.",
    normalRange: "55 - 63 سم",
  },
  armCircumference: {
    title: "محيط دوران الذراع (Arm Circumference)",
    tip: "حول أعرض جزء في العضلة العلوية للذراع أثناء استرخاء اليد.",
    normalRange: "26 - 38 سم",
  },
  wristCircumference: {
    title: "محيط المعصم (Wrist)",
    tip: "حول عظمة المعصم بالضبط.",
    normalRange: "15 - 20 سم",
  },
  skirtLength: {
    title: "طول التنورة (Skirt Length)",
    tip: "من خط الخصر الطبيعي نزولاً على جانب الجسم حتى الطول المرغوب (فوق الركبة، الركبة، أو الكاحل).",
    normalRange: "50 - 100 سم",
  },
  dressLength: {
    title: "طول الفستان الإجمالي (Dress Length)",
    tip: "من أعلى نقطة في الكتف نزولاً على بروز الصدر حتى الحاشية السفلية المرغوبة.",
    normalRange: "90 - 150 سم",
  },
  thighCircumference: {
    title: "محيط الفخذ (Thigh)",
    tip: "حول أعرض نقطة في أعلى الفخذ.",
    normalRange: "50 - 70 سم",
  },
};

export function InteractiveMannequin({
  activeKey = "bust",
  onSelectKey,
  values = {},
  unit = "سم",
}: InteractiveMannequinProps) {
  const currentKey = activeKey || "bust";
  const activeInfo = MEASUREMENT_TIPS[currentKey] || MEASUREMENT_TIPS.bust;
  const currentValue = values[currentKey];

  return (
    <div className="bg-white rounded-2xl border-2 border-stone-200 p-5 shadow-sm flex flex-col h-full">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-stone-100 text-right">
        <span className="text-xs font-bold bg-teal-100 text-teal-800 px-2.5 py-1 rounded-full flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" />
          تفاعل مباشر
        </span>
        <div className="flex items-center gap-2">
          <h4 className="font-bold text-stone-900 text-base">دليل ومخطط أخذ القياسات</h4>
          <HelpCircle className="w-5 h-5 text-teal-700" />
        </div>
      </div>

      {/* SVG Mannequin & Tape Lines */}
      <div className="relative flex-1 flex items-center justify-center min-h-[340px] bg-stone-50/70 rounded-xl p-4 overflow-hidden border border-stone-200/60">
        <svg
          viewBox="0 0 320 500"
          className="w-full max-w-[280px] h-auto drop-shadow-sm transition-all duration-300 select-none"
        >
          <defs>
            <linearGradient id="mannequinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e7e5e4" />
              <stop offset="100%" stopColor="#d6d3d1" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="glow" />
              <feComposite in="SourceGraphic" in2="glow" operator="over" />
            </filter>
          </defs>

          {/* Stand base & pole */}
          <ellipse cx="160" cy="480" rx="60" ry="12" fill="#a8a29e" />
          <line x1="160" y1="360" x2="160" y2="480" stroke="#78716c" strokeWidth="6" strokeLinecap="round" />

          {/* Mannequin Torso Silhouette */}
          <path
            d="
              M 160 40 
              C 152 40, 146 48, 146 58 
              C 146 68, 130 76, 110 88 
              C 94 98, 88 116, 92 140 
              C 96 162, 102 180, 114 200 
              C 120 210, 122 225, 118 240 
              C 114 255, 106 275, 104 295 
              C 102 315, 110 345, 130 360 
              L 190 360 
              C 210 345, 218 315, 216 295 
              C 214 275, 206 255, 202 240 
              C 198 225, 200 210, 206 200 
              C 218 180, 224 162, 228 140 
              C 232 116, 226 98, 210 88 
              C 190 76, 174 68, 174 58 
              C 174 48, 168 40, 160 40 Z
            "
            fill="url(#mannequinGrad)"
            stroke="#a8a29e"
            strokeWidth="2"
          />

          {/* Neck & Neckline Guide */}
          <path
            d="M 146 58 Q 160 66 174 58"
            fill="none"
            stroke={currentKey === "neckCircumference" ? "#d97706" : "#cbd5e1"}
            strokeWidth={currentKey === "neckCircumference" ? "4" : "1.5"}
            strokeDasharray={currentKey === "neckCircumference" ? "none" : "3 3"}
            className="cursor-pointer transition-all"
            onClick={() => onSelectKey?.("neckCircumference")}
          />

          {/* Shoulder Width Line */}
          <g
            className="cursor-pointer transition-all group"
            onClick={() => onSelectKey?.("shoulderWidth")}
          >
            <line
              x1="110"
              y1="88"
              x2="210"
              y2="88"
              stroke={currentKey === "shoulderWidth" ? "#d97706" : "#cbd5e1"}
              strokeWidth={currentKey === "shoulderWidth" ? "4" : "2"}
              strokeDasharray={currentKey === "shoulderWidth" ? "none" : "4 3"}
              filter={currentKey === "shoulderWidth" ? "url(#glow)" : undefined}
            />
            <circle cx="110" cy="88" r="4" fill={currentKey === "shoulderWidth" ? "#d97706" : "#94a3b8"} />
            <circle cx="210" cy="88" r="4" fill={currentKey === "shoulderWidth" ? "#d97706" : "#94a3b8"} />
          </g>

          {/* Bust Line */}
          <g
            className="cursor-pointer transition-all group"
            onClick={() => onSelectKey?.("bust")}
          >
            <ellipse
              cx="160"
              cy="160"
              rx="64"
              ry="16"
              fill="none"
              stroke={currentKey === "bust" ? "#d97706" : "#cbd5e1"}
              strokeWidth={currentKey === "bust" ? "5" : "2"}
              strokeDasharray={currentKey === "bust" ? "none" : "4 3"}
              filter={currentKey === "bust" ? "url(#glow)" : undefined}
            />
            <circle cx="130" cy="160" r="3.5" fill={currentKey === "bust" ? "#d97706" : "#94a3b8"} />
            <circle cx="190" cy="160" r="3.5" fill={currentKey === "bust" ? "#d97706" : "#94a3b8"} />
          </g>

          {/* Waist Line */}
          <g
            className="cursor-pointer transition-all"
            onClick={() => onSelectKey?.("waist")}
          >
            <ellipse
              cx="160"
              cy="240"
              rx="42"
              ry="10"
              fill="none"
              stroke={currentKey === "waist" ? "#d97706" : "#cbd5e1"}
              strokeWidth={currentKey === "waist" ? "5" : "2"}
              strokeDasharray={currentKey === "waist" ? "none" : "4 3"}
              filter={currentKey === "waist" ? "url(#glow)" : undefined}
            />
          </g>

          {/* Hips Line */}
          <g
            className="cursor-pointer transition-all"
            onClick={() => onSelectKey?.("hips")}
          >
            <ellipse
              cx="160"
              cy="310"
              rx="56"
              ry="14"
              fill="none"
              stroke={currentKey === "hips" ? "#d97706" : "#cbd5e1"}
              strokeWidth={currentKey === "hips" ? "5" : "2"}
              strokeDasharray={currentKey === "hips" ? "none" : "4 3"}
              filter={currentKey === "hips" ? "url(#glow)" : undefined}
            />
          </g>

          {/* Vertical Back / Front Length Guide */}
          <g
            className="cursor-pointer transition-all"
            onClick={() => onSelectKey?.("backLength")}
          >
            <line
              x1="160"
              y1="58"
              x2="160"
              y2="240"
              stroke={
                currentKey === "backLength" || currentKey === "frontWaistLength"
                  ? "#d97706"
                  : "#e2e8f0"
              }
              strokeWidth={
                currentKey === "backLength" || currentKey === "frontWaistLength"
                  ? "3.5"
                  : "1"
              }
              strokeDasharray="4 2"
            />
          </g>

          {/* Left Sleeve / Arm Guide */}
          <g
            className="cursor-pointer transition-all"
            onClick={() => onSelectKey?.("sleeveLength")}
          >
            <path
              d="M 94 98 C 65 150, 55 220, 50 290"
              fill="none"
              stroke={
                currentKey === "sleeveLength" || currentKey === "armCircumference"
                  ? "#d97706"
                  : "#e2e8f0"
              }
              strokeWidth={
                currentKey === "sleeveLength" || currentKey === "armCircumference"
                  ? "4"
                  : "1.5"
              }
              strokeDasharray={
                currentKey === "sleeveLength" || currentKey === "armCircumference"
                  ? "none"
                  : "3 3"
              }
            />
          </g>

          {/* Skirt / Hem Guide */}
          <g
            className="cursor-pointer transition-all"
            onClick={() => onSelectKey?.("skirtLength")}
          >
            <line
              x1="104"
              y1="360"
              x2="216"
              y2="360"
              stroke={currentKey === "skirtLength" ? "#d97706" : "#cbd5e1"}
              strokeWidth={currentKey === "skirtLength" ? "4" : "1.5"}
              strokeDasharray="4 2"
            />
          </g>

          {/* Active Measurement Marker Pin */}
          <g className="animate-bounce" style={{ transformOrigin: "center" }}>
            {currentKey === "bust" && (
              <circle cx="228" cy="160" r="7" fill="#d97706" stroke="#fff" strokeWidth="2" />
            )}
            {currentKey === "waist" && (
              <circle cx="204" cy="240" r="7" fill="#d97706" stroke="#fff" strokeWidth="2" />
            )}
            {currentKey === "hips" && (
              <circle cx="218" cy="310" r="7" fill="#d97706" stroke="#fff" strokeWidth="2" />
            )}
            {currentKey === "shoulderWidth" && (
              <circle cx="210" cy="88" r="7" fill="#d97706" stroke="#fff" strokeWidth="2" />
            )}
          </g>
        </svg>

        {/* Live Value Tag Overlay */}
        {currentValue !== undefined && currentValue !== null && !isNaN(currentValue) && (
          <div className="absolute top-4 left-4 bg-stone-900 text-white px-3 py-1.5 rounded-xl text-sm font-bold shadow-md flex items-center gap-1.5 animate-in fade-in">
            <span className="text-amber-400 font-mono text-base">{currentValue}</span>
            <span className="text-xs text-stone-300">{unit}</span>
          </div>
        )}
      </div>

      {/* Dynamic Tailor Tips Box */}
      <div className="mt-4 p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 text-right animate-in fade-in">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-semibold text-stone-500">
            النطاق المعتاد: {activeInfo.normalRange}
          </span>
          <h5 className="font-bold text-amber-950 text-sm">{activeInfo.title}</h5>
        </div>
        <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
          {activeInfo.tip}
        </p>
      </div>
    </div>
  );
}
