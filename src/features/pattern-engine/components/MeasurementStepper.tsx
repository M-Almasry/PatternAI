"use client";

import React from "react";
import { Plus, Minus } from "lucide-react";
import { cn } from "@/shared/utils/cn";

export interface MeasurementStepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
  onFocus?: () => void;
  onBlur?: () => void;
  helperText?: string;
  highlighted?: boolean;
}

export function MeasurementStepper({
  label,
  value,
  onChange,
  unit = "سم",
  step = 0.5,
  min = 10,
  max = 250,
  onFocus,
  onBlur,
  helperText,
  highlighted = false,
}: MeasurementStepperProps) {
  const handleIncrement = (amount: number) => {
    const nextVal = Math.min(Math.max(Math.round((value + amount) * 10) / 10, min), max);
    onChange(nextVal);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseFloat(e.target.value);
    if (isNaN(parsed)) {
      onChange(0);
    } else {
      onChange(Math.min(Math.max(parsed, min), max));
    }
  };

  return (
    <div
      className={cn(
        "p-3 rounded-2xl border transition-all duration-200 text-right",
        highlighted
          ? "bg-teal-50/80 border-teal-400 ring-2 ring-teal-200/60 shadow-sm"
          : "bg-white border-stone-200 hover:border-stone-300"
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
          {highlighted && <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse" />}
          <span>{label}</span>
        </label>
        {helperText && <span className="text-[10px] text-stone-400 font-normal">{helperText}</span>}
      </div>

      <div className="flex items-center gap-1.5">
        {/* Decrement Button */}
        <button
          type="button"
          onClick={() => handleIncrement(-step)}
          className="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 active:scale-95 flex items-center justify-center transition-all shrink-0 select-none"
          title={`إنقاص ${step} ${unit}`}
          aria-label={`إنقاص ${label}`}
        >
          <Minus className="w-4 h-4" />
        </button>

        {/* Numeric Input */}
        <div className="relative flex-1">
          <input
            type="number"
            step={step}
            min={min}
            max={max}
            value={value === 0 ? "" : value}
            onChange={handleInputChange}
            onFocus={onFocus}
            onBlur={onBlur}
            className="w-full text-center font-mono font-bold text-base text-stone-900 bg-stone-50 border border-stone-200 rounded-xl py-1.5 px-6 focus:bg-white focus:ring-2 focus:ring-teal-600 focus:border-teal-600 transition-all outline-none tabular-nums"
          />
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-stone-400 select-none pointer-events-none">
            {unit}
          </span>
        </div>

        {/* Increment Button */}
        <button
          type="button"
          onClick={() => handleIncrement(step)}
          className="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 active:scale-95 flex items-center justify-center transition-all shrink-0 select-none"
          title={`زيادة ${step} ${unit}`}
          aria-label={`زيادة ${label}`}
        >
          <Plus className="w-4 h-4" />
        </button>

        {/* Fast ±1.0 Quick Step */}
        <div className="flex items-center gap-1 border-r border-stone-200 pr-1.5 mr-0.5">
          <button
            type="button"
            onClick={() => handleIncrement(-1.0)}
            className="px-1.5 py-1 text-[10px] font-mono font-bold rounded-lg bg-stone-100 text-stone-600 hover:bg-stone-200 active:scale-95"
            title="إنقاص 1.0 سم"
          >
            -1
          </button>
          <button
            type="button"
            onClick={() => handleIncrement(1.0)}
            className="px-1.5 py-1 text-[10px] font-mono font-bold rounded-lg bg-stone-100 text-stone-600 hover:bg-stone-200 active:scale-95"
            title="زيادة 1.0 سم"
          >
            +1
          </button>
        </div>
      </div>
    </div>
  );
}
