"use client";

import React, { forwardRef } from "react";
import { cn } from "../utils/cn";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "amber";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      type = "button",
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]";

    const variantStyles = {
      primary:
        "bg-teal-700 text-white hover:bg-teal-800 focus-visible:ring-teal-600 shadow-sm shadow-teal-900/10",
      secondary:
        "bg-stone-200 text-stone-900 hover:bg-stone-300 focus-visible:ring-stone-400",
      outline:
        "border-2 border-stone-300 bg-white text-stone-800 hover:bg-stone-50 hover:border-stone-400 focus-visible:ring-stone-400 shadow-sm",
      ghost:
        "bg-transparent text-stone-700 hover:bg-stone-100 focus-visible:ring-stone-300",
      danger:
        "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500 shadow-sm",
      amber:
        "bg-amber-600 text-white hover:bg-amber-700 focus-visible:ring-amber-500 shadow-sm shadow-amber-900/10",
    };

    const sizeStyles = {
      sm: "text-sm px-3 py-1.5 min-h-[38px] gap-1.5",
      md: "text-base px-4 py-2.5 min-h-[48px] gap-2", // 48px touch target for accessibility
      lg: "text-lg px-6 py-3 min-h-[54px] gap-2.5 font-semibold",
      icon: "min-h-[44px] min-w-[44px] p-2",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          isLoading && "cursor-wait",
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <>
            {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
