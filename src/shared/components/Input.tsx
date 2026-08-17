"use client";

import React, { forwardRef } from "react";
import { cn } from "../utils/cn";
import { AlertCircle } from "lucide-react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  unit?: string; // e.g. "سم"
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      label,
      helperText,
      error,
      unit,
      leftIcon,
      rightIcon,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? `input-${label.replace(/\s+/g, "-")}` : undefined);

    return (
      <div className="w-full text-right">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-semibold text-stone-800 mb-1.5 select-none"
          >
            {label}
            {props.required && <span className="text-red-500 mr-1">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3.5 flex items-center pointer-events-none text-stone-400">
              {leftIcon}
            </div>
          )}

          <input
            id={inputId}
            type={type}
            ref={ref}
            className={cn(
              "w-full min-h-[48px] px-4 py-2.5 rounded-xl text-base bg-white border-2 text-stone-900",
              "border-stone-200 placeholder:text-stone-400",
              "focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 focus:outline-none",
              "transition-all duration-150",
              "disabled:bg-stone-100 disabled:text-stone-500 disabled:cursor-not-allowed",
              unit && "pl-14",
              leftIcon && "pl-11",
              rightIcon && "pr-11",
              error && "border-red-500 focus:border-red-600 focus:ring-red-500/10",
              className
            )}
            {...props}
          />

          {unit && (
            <div className="absolute left-3.5 flex items-center pointer-events-none text-xs font-bold text-stone-500 bg-stone-100 px-2 py-1 rounded-md border border-stone-200">
              {unit}
            </div>
          )}

          {rightIcon && !unit && (
            <div className="absolute right-3.5 flex items-center pointer-events-none text-stone-400">
              {rightIcon}
            </div>
          )}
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

Input.displayName = "Input";
