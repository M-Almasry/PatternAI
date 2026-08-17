"use client";

import React from "react";
import { cn } from "../utils/cn";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "atelier" | "teal" | "amber" | "rose" | "gray" | "outline";
  size?: "sm" | "md";
  dot?: boolean;
}

export function Badge({
  className,
  variant = "teal",
  size = "md",
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const variantStyles = {
    atelier: "bg-stone-200 text-stone-900 border-stone-300",
    teal: "bg-teal-100 text-teal-900 border-teal-200",
    amber: "bg-amber-100 text-amber-900 border-amber-200",
    rose: "bg-rose-100 text-rose-900 border-rose-200",
    gray: "bg-stone-100 text-stone-700 border-stone-200",
    outline: "bg-transparent text-stone-700 border-stone-300",
  };

  const dotColors = {
    atelier: "bg-stone-600",
    teal: "bg-teal-600",
    amber: "bg-amber-600",
    rose: "bg-rose-600",
    gray: "bg-stone-500",
    outline: "bg-stone-400",
  };

  const sizeStyles = {
    sm: "text-xs px-2.5 py-0.5 rounded-full",
    md: "text-sm px-3 py-1 rounded-full",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium border select-none transition-colors",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn("w-2 h-2 rounded-full shrink-0", dotColors[variant])}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
