"use client";

import React, { useState } from "react";
import type { PatternDraft, PatternPiece } from "../types";
import { renderSinglePieceSvg } from "../exporters/svgRenderer";
import { Scissors, Layers, CheckCircle2, Ruler, Download, Printer } from "lucide-react";
import { useToast } from "@/shared/components/Toast";
import { cn } from "@/shared/utils/cn";

export interface PieceInspectorProps {
  draft: PatternDraft;
  selectedPieceId?: string;
  onSelectPiece?: (pieceId: string) => void;
  onPrintPiece?: (pieceId: string) => void;
}

export function PieceInspector({
  draft,
  selectedPieceId,
  onSelectPiece,
  onPrintPiece,
}: PieceInspectorProps) {
  const [fabricWidthCm, setFabricWidthCm] = useState<number>(150);
  const { success, error } = useToast();

  // High precision fabric calculation
  // Total cut surface area in cm²
  const totalAreaCm2 = draft.pieces.reduce((sum, p) => {
    const pieceAreaCm2 = (p.widthMm / 10) * (p.heightMm / 10) * (p.cutCount || 1);
    // Real garment pieces have an effective packing efficiency factor of ~0.75-0.85
    return sum + pieceAreaCm2 * 0.8;
  }, 0);

  // Required linear fabric meters = Total required area / Fabric roll width + 15% cutting buffer
  const linearLengthMeters = Math.max(
    Math.ceil(((totalAreaCm2 * 1.15) / fabricWidthCm / 100) * 10) / 10,
    1.0
  );

  const handleDownloadPieceSvg = (e: React.MouseEvent, piece: PatternPiece) => {
    e.stopPropagation();
    try {
      const svg = renderSinglePieceSvg(piece, undefined, draft.seamAllowanceMm);
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `PatternAI_${draft.garmentType}_${piece.id}.svg`;
      link.click();
      URL.revokeObjectURL(url);
      success(`تم تنزيل ملف SVG لقطعة (${piece.name})`);
    } catch (err) {
      console.error(err);
      error("فشل تنزيل ملف SVG للقطعة");
    }
  };

  const handleTriggerPiecePrint = (e: React.MouseEvent, pieceId: string) => {
    e.stopPropagation();
    onPrintPiece?.(pieceId);
  };

  return (
    <div className="space-y-4 text-right">
      {/* Fabric Yardage & Cut Summary Card */}
      <div className="p-4 rounded-3xl bg-teal-900 text-white shadow-md space-y-3 relative overflow-hidden">
        <div className="absolute -left-6 -bottom-6 w-28 h-28 bg-teal-600/30 rounded-full blur-xl pointer-events-none" />

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-teal-200 flex items-center gap-1.5">
            <Scissors className="w-4 h-4 text-amber-400" />
            <span>استهلاك القماش الهندسي الدقيق</span>
          </span>

          {/* Fabric Width Selector Chips */}
          <div className="flex items-center gap-1 bg-teal-950/80 p-0.5 rounded-xl border border-teal-800/80 text-[10px] font-mono">
            {[110, 140, 150].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setFabricWidthCm(w)}
                className={cn(
                  "px-2 py-0.5 rounded-lg font-bold transition-all",
                  fabricWidthCm === w ? "bg-amber-500 text-stone-950 shadow-sm" : "text-teal-200 hover:text-white"
                )}
              >
                {w} سم
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black font-mono tracking-tight text-amber-300">
            ~ {linearLengthMeters}
          </span>
          <span className="text-sm font-bold text-teal-100">
            متر طولي قماش مطلوب (عرض {fabricWidthCm} سم)
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 text-xs border-t border-teal-800/80 font-mono text-teal-200">
          <div>
            <span className="text-teal-400">المساحة الإجمالية: </span>
            <span className="font-bold text-white">{Math.round(totalAreaCm2)} سم²</span>
          </div>
          <div>
            <span className="text-teal-400">هامش التبذير والقص: </span>
            <span className="font-bold text-amber-300">+15% متضمنة</span>
          </div>
        </div>
      </div>

      {/* Pieces List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h4 className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-teal-700" />
            <span>أجزاء وتفاصيل البترون ({draft.pieces.length})</span>
          </h4>
          <span className="text-[10px] text-stone-400">انقري للطباعة المنفردة</span>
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
                  "p-3.5 rounded-2xl border-2 transition-all duration-200 cursor-pointer select-none space-y-2",
                  isSelected
                    ? "bg-teal-50/80 border-teal-600 ring-2 ring-teal-500/20 shadow-sm"
                    : "bg-white border-stone-200 hover:border-stone-300 hover:bg-stone-50"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-teal-100 text-teal-900 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <h5 className="text-xs font-bold text-stone-900 truncate">{piece.name}</h5>
                  </div>

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 font-mono shrink-0">
                    قص: {piece.cutCount}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-stone-500 font-mono bg-stone-50 p-2 rounded-xl border border-stone-100">
                  <div className="flex items-center gap-1 text-teal-900 font-bold">
                    <Ruler className="w-3.5 h-3.5 text-stone-400" />
                    <span>{widthCm} سم</span>
                    <span className="text-stone-300">×</span>
                    <span>{heightCm} سم</span>
                  </div>

                  {piece.grainline && (
                    <span className="text-[10px] text-emerald-700 flex items-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>خط نسيج</span>
                    </span>
                  )}
                </div>

                {/* Per-piece direct print & SVG export buttons */}
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={(e) => handleTriggerPiecePrint(e, piece.id)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5 text-amber-700" />
                    <span>طباعة هذه القطعة</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleDownloadPieceSvg(e, piece)}
                    className="flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 text-xs font-bold transition-colors"
                    title="تنزيل SVG"
                  >
                    <Download className="w-3.5 h-3.5 text-stone-600" />
                    <span>SVG</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
