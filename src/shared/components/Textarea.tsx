"use client";

import React, { forwardRef } from "react";
import { cn } from "../utils/cn";
import { AlertCircle } from "lucide-react";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, helperText, error, id, rows = 3, ...props }, ref) => {
    const textareaId = id || (label ? `textarea-${label.replace(/\s+/g, "-")}` : undefined);

    return (
      <div className="w-full text-right">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-semibold text-stone-800 mb-1.5 select-none"
          >
            {label}
            {props.required && <span className="text-red-500 mr-1">*</span>}
          </label>
        )}
        <textarea
          id={textareaId}
          ref={ref}
          rows={rows}
          className={cn(
            "w-full px-4 py-2.5 rounded-xl text-base bg-white border-2 text-stone-900 resize-y",
            "border-stone-200 placeholder:text-stone-400",
            "focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 focus:outline-none",
            "transition-all duration-150",
            "disabled:bg-stone-100 disabled:text-stone-500 disabled:cursor-not-allowed",
            error && "border-red-500 focus:border-red-600 focus:ring-red-500/10",
            className
          )}
          {...props}
        />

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

Textarea.displayName = "Textarea";
