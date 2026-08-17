"use client";

import React, { useState } from "react";
import { cn } from "@/shared/utils/cn";
import { ChevronDown, Check, Sparkles } from "lucide-react";

export interface AttributeOption {
  value: string;
  label: string;
}

export interface AttributePillProps {
  label: string;
  value: string;
  options: AttributeOption[];
  confidence?: number;
  onChange: (newValue: string) => void;
}

export function AttributePill({
  label,
  value,
  options,
  confidence,
  onChange,
}: AttributePillProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find((opt) => opt.value === value) || {
    value,
    label: value,
  };

  const confidencePercent = confidence ? Math.round(confidence * 100) : null;
  const isHighConfidence = confidencePercent && confidencePercent >= 90;

  return (
    <div className="relative bg-white p-3.5 rounded-2xl border-2 border-stone-200 shadow-sm text-right hover:border-teal-600 transition-all">
      <div className="flex items-center justify-between mb-1.5">
        {confidencePercent && (
          <span
            className={cn(
              "text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1",
              isHighConfidence
                ? "bg-teal-100 text-teal-800"
                : "bg-amber-100 text-amber-800"
            )}
          >
            <Sparkles className="w-3 h-3" />
            <span>ثقة {confidencePercent}%</span>
          </span>
        )}
        <span className="text-xs font-semibold text-stone-500">{label}</span>
      </div>

      {/* Interactive Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-1.5 px-2.5 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 transition-all text-stone-900 font-bold text-sm min-h-[44px]"
      >
        <ChevronDown
          className={cn("w-4 h-4 text-stone-400 transition-transform", isOpen && "rotate-180")}
        />
        <span className="text-teal-900 font-bold">{selectedOption.label}</span>
      </button>

      {/* Popover Selection List */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border-2 border-stone-200 p-2 z-40 max-h-60 overflow-y-auto animate-in fade-in zoom-in-95">
            <p className="text-[11px] text-stone-400 font-semibold px-3 py-1 text-right border-b border-stone-100 mb-1">
              اختاري القيمة الصحيحة:
            </p>
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors text-right",
                    isSelected
                      ? "bg-teal-50 text-teal-900 font-bold"
                      : "text-stone-700 hover:bg-stone-100"
                  )}
                >
                  {isSelected && <Check className="w-4 h-4 text-teal-700" />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
