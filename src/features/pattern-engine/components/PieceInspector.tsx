"use client";

import React from "react";
import type { PatternDraft } from "../types";
import { Scissors, Layers, CheckCircle2, Ruler } from "lucide-react";
import { cn } from "@/shared/utils/cn";

export interface PieceInspectorProps {
  draft: PatternDraft;
  selectedPieceId?: string;
  onSelectPiece?: (pieceId: string) => void;
}

export function PieceInspector({
  draft,
  selectedPieceId,
  onSelectPiece,
}: PieceInspectorProps) {
  // Approximate fabric estimation based on bounding box + layout buffer
  const fabricWidthCm = 150; // Standard fabric roll width
  const totalLengthMeters = Math.max(
    Math.round(((draft.totalHeightMm + 200) / 1000) * 10) / 10,
    1.0
  );

  return (
    <div className="space-y-4 text-right">
      {/* Fabric Yardage & Cut Summary Card */}
      <div className="p-4 rounded-2xl bg-teal-900 text-white shadow-md space-y-3 relative overflow-hidden">
        <div className="absolute -left-6 -bottom-6 w-24 h-24 bg-teal-600/30 rounded-full blur-xl pointer-events-none" />

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-teal-200 flex items-center gap-1.5">
            <Scissors className="w-4 h-4 text-teal-300" />
            <span>تقدير استهلاك القماش</span>
          </span>
          <span className="text-[10px] font-mono bg-teal-800/80 px-2 py-0.5 rounded-md text-teal-200">
            عرض القماش {fabricWidthCm} سم
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black font-mono tracking-tight text-amber-300">
            ~ {totalLengthMeters}
          </span>
          <span className="text-sm font-bold text-teal-100">
            متر طولي قماش مطلوب للقص
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1 text-xs border-t border-teal-800/60 font-mono text-teal-200">
          <div>
            <span className="text-teal-400">إجمالي القطع: </span>
            <span className="font-bold text-white">{draft.pieces.length} أجزاء</span>
          </div>
          <div>
            <span className="text-teal-400">هامش الخياطة: </span>
            <span className="font-bold text-white">{draft.seamAllowanceMm / 10} سم</span>
          </div>
        </div>
      </div>

      {/* Pieces List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h4 className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-stone-500" />
            <span>أجزاء البترون المفصلة ({draft.pieces.length})</span>
          </h4>
          <span className="text-[10px] text-stone-400">انقري للتفاصيل</span>
        </div>

        <div className="space-y-2">
          {draft.pieces.map((piece, idx) => {
            const isSelected = selectedPieceId === piece.id;
            const widthCm = Math.round(piece.widthMm / 10);
            const heightCm = Math.round(piece.heightMm / 10);

            return (
              <div
                key={piece.id}
                onClick={() => onSelectPiece?.(piece.id)}
                className={cn(
                  "p-3 rounded-2xl border transition-all duration-200 cursor-pointer select-none",
                  isSelected
                    ? "bg-teal-50 border-teal-500 ring-2 ring-teal-200 shadow-sm"
                    : "bg-white border-stone-200 hover:border-stone-300 hover:bg-stone-50"
                )}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-stone-100 text-stone-700 font-mono font-bold text-xs flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <h5 className="text-xs font-bold text-stone-900">{piece.name}</h5>
                  </div>

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 font-mono">
                    قص: {piece.cutCount}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-stone-500 font-mono bg-stone-50 p-1.5 rounded-xl border border-stone-100">
                  <div className="flex items-center gap-1 text-teal-800 font-bold">
                    <Ruler className="w-3 h-3 text-stone-400" />
                    <span>العرض: {widthCm} سم</span>
                    <span className="text-stone-300">×</span>
                    <span>الطول: {heightCm} سم</span>
                  </div>

                  {piece.grainline && (
                    <span className="text-[10px] text-emerald-700 flex items-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>خط نسيج</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
