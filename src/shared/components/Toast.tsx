"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "../utils/cn";

export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  toast: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, type: ToastType = "info") => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, message, type }]);

      setTimeout(() => {
        removeToast(id);
      }, 4000);
    },
    [removeToast]
  );

  const success = useCallback((message: string) => toast(message, "success"), [toast]);
  const error = useCallback((message: string) => toast(message, "error"), [toast]);
  const info = useCallback((message: string) => toast(message, "info"), [toast]);

  return (
    <ToastContext.Provider value={{ toast, success, error, info }}>
      {children}
      {/* Toast viewport */}
      <div
        className="fixed bottom-6 left-6 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none"
        aria-live="polite"
        aria-atomic="true"
      >
        {toasts.map((t) => {
          const isSuccess = t.type === "success";
          const isError = t.type === "error";

          return (
            <div
              key={t.id}
              className={cn(
                "pointer-events-auto flex items-center justify-between p-4 rounded-xl shadow-lg border text-right transition-all duration-200 animate-in slide-in-from-bottom-5",
                isSuccess && "bg-teal-900 text-white border-teal-800",
                isError && "bg-red-900 text-white border-red-800",
                !isSuccess && !isError && "bg-stone-900 text-white border-stone-800"
              )}
            >
              <button
                onClick={() => removeToast(t.id)}
                className="p-1 text-white/70 hover:text-white rounded-lg transition-colors -mr-1"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-medium">{t.message}</span>
                {isSuccess && <CheckCircle2 className="w-5 h-5 text-teal-300 shrink-0" />}
                {isError && <AlertCircle className="w-5 h-5 text-red-300 shrink-0" />}
                {!isSuccess && !isError && <Info className="w-5 h-5 text-stone-300 shrink-0" />}
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
