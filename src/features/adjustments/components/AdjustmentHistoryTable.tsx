"use client";

import React from "react";
import type { AdjustmentLogItem } from "../types";
import { ArrowLeft, Clock, History } from "lucide-react";

export interface AdjustmentHistoryTableProps {
  items: AdjustmentLogItem[];
}

export function AdjustmentHistoryTable({ items }: AdjustmentHistoryTableProps) {
  if (items.length === 0) {
    return (
      <div className="bg-stone-50 p-6 rounded-2xl border border-stone-200 text-center text-stone-500 text-sm">
        لا توجد تصحيحات مسجلة بعد. كل مرة تعدلين فيها على اقتراح الذكاء الاصطناعي سيتم تسجيلها هنا ليتعلم النظام أسلوبك في التفصيل.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border-2 border-stone-200 overflow-hidden shadow-sm text-right">
      <div className="p-4 border-b border-stone-100 bg-stone-50/50 flex items-center justify-between">
        <span className="text-xs text-stone-500 font-medium">
          {items.length} تعديلات مسجلة
        </span>
        <div className="flex items-center gap-2">
          <h4 className="font-bold text-stone-900 text-sm">
            سجل تعديلات الوالدة وتطور الذكاء الاصطناعي
          </h4>
          <History className="w-4 h-4 text-teal-700" />
        </div>
      </div>

      <div className="divide-y divide-stone-100 overflow-x-auto">
        {items.map((item) => (
          <div key={item.id} className="p-4 hover:bg-stone-50/80 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-xs text-stone-400 font-mono flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>
                {new Date(item.createdAt).toLocaleDateString("ar-SA", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-teal-900 bg-teal-100 px-2.5 py-1 rounded-lg">
                {item.adjustedValue}
              </span>
              <ArrowLeft className="w-4 h-4 text-stone-400" />
              <span className="text-xs font-semibold text-stone-500 line-through">
                {item.originalValue}
              </span>
              <span className="text-xs font-bold text-stone-900 font-mono">
                {item.fieldName}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
