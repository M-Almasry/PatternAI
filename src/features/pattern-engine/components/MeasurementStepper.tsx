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
        "p-3 rounded-2xl border-2 transition-all duration-200 text-right select-none",
        highlighted
          ? "bg-teal-50/90 border-teal-700 ring-2 ring-teal-500/25 shadow-sm"
          : "bg-white border-stone-200 hover:border-stone-300"
      )}
    >
      {/* Label Row */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <label className="text-xs font-bold text-stone-900 flex items-center gap-1.5 cursor-pointer">
          {highlighted && <span className="w-2.5 h-2.5 rounded-full bg-teal-700 animate-pulse" />}
          <span>{label}</span>
        </label>
        {helperText && <span className="text-[11px] text-stone-400 font-normal">{helperText}</span>}
      </div>

      {/* Stepper Controls */}
      <div className="flex items-center gap-1.5">
        {/* Fast -1.0 */}
        <button
          type="button"
          onClick={() => handleIncrement(-1.0)}
          className="h-10 px-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 active:scale-95 font-mono text-xs font-bold transition-all shrink-0 cursor-pointer"
          title="إنقاص 1.0 سم"
        >
          -1
        </button>

        {/* Step -0.5 */}
        <button
          type="button"
          onClick={() => handleIncrement(-step)}
          className="w-10 h-10 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 active:scale-95 flex items-center justify-center transition-all shrink-0 cursor-pointer"
          title={`إنقاص ${step} ${unit}`}
          aria-label={`إنقاص ${label}`}
        >
          <Minus className="w-4 h-4 stroke-[2.5]" />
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
            className="w-full text-center font-mono font-black text-base text-stone-900 bg-stone-50 border border-stone-300 rounded-xl py-2 px-6 focus:bg-white focus:ring-2 focus:ring-teal-700 focus:border-teal-700 transition-all outline-none tabular-nums"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400 select-none pointer-events-none">
            {unit}
          </span>
        </div>

        {/* Step +0.5 */}
        <button
          type="button"
          onClick={() => handleIncrement(step)}
          className="w-10 h-10 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 active:scale-95 flex items-center justify-center transition-all shrink-0 cursor-pointer"
          title={`زيادة ${step} ${unit}`}
          aria-label={`زيادة ${label}`}
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
        </button>

        {/* Fast +1.0 */}
        <button
          type="button"
          onClick={() => handleIncrement(1.0)}
          className="h-10 px-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 active:scale-95 font-mono text-xs font-bold transition-all shrink-0 cursor-pointer"
          title="زيادة 1.0 سم"
        >
          +1
        </button>
      </div>
    </div>
  );
}
