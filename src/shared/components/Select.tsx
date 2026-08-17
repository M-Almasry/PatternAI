"use client";

import React, { forwardRef } from "react";
import { cn } from "../utils/cn";
import { AlertCircle, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options: SelectOption[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, helperText, error, options, id, ...props }, ref) => {
    const selectId = id || (label ? `select-${label.replace(/\s+/g, "-")}` : undefined);

    return (
      <div className="w-full text-right">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-sm font-semibold text-stone-800 mb-1.5 select-none"
          >
            {label}
            {props.required && <span className="text-red-500 mr-1">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            className={cn(
              "w-full min-h-[48px] px-4 py-2.5 rounded-xl text-base bg-white border-2 text-stone-900 appearance-none",
              "border-stone-200",
              "focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 focus:outline-none",
              "transition-all duration-150 pl-10",
              "disabled:bg-stone-100 disabled:text-stone-500 disabled:cursor-not-allowed",
              error && "border-red-500 focus:border-red-600 focus:ring-red-500/10",
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-stone-500">
            <ChevronDown className="w-5 h-5" />
          </div>
        </div>

        {error ? (
          <p className="flex items-center gap-1 mt-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </p>
        ) : helperText ? (
          <p className="mt-1.5 text-xs text-stone-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Select.displayName = "Select";
