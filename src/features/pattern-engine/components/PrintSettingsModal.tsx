"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Modal } from "@/shared/components/Modal";
import { Button } from "@/shared/components/Button";
import { Select } from "@/shared/components/Select";
import {
  calculatePiecesTilingGrid,
  generateTiledPdf,
  printDirectlyFromBrowser,
} from "../exporters/pdfTiler";
import { renderPatternSvg, renderSinglePieceSvg, getRecommendedSingleSheetPaper } from "../exporters/svgRenderer";
import type { PatternDraft, PaperSize, PatternPiece } from "../types";
import {
  Download,
  AlertTriangle,
  Printer,
  FileCode,
  Layers,
  Check,
  Sparkles,
} from "lucide-react";
import { useToast } from "@/shared/components/Toast";
import { cn } from "@/shared/utils/cn";

export interface PrintSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  draft: PatternDraft;
  initialPaperSize?: PaperSize;
  initialSelectedPieceId?: string;
}

export function PrintSettingsModal({
  isOpen,
  onClose,
  draft,
  initialPaperSize = "A4",
  initialSelectedPieceId,
}: PrintSettingsModalProps) {
  const [paperSize, setPaperSize] = useState<PaperSize>(initialPaperSize);
  const [includeCalibration, setIncludeCalibration] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedPieceIds, setSelectedPieceIds] = useState<string[]>([]);
  const { success, error, info } = useToast();

  // Reset or initialize selected pieces when modal opens
  useEffect(() => {
    if (isOpen) {
      if (initialSelectedPieceId) {
        setSelectedPieceIds([initialSelectedPieceId]);
        // Auto recommend optimal paper size for this single piece
        const singlePiece = draft.pieces.find((p) => p.id === initialSelectedPieceId);
        if (singlePiece) {
          const rec = getRecommendedSingleSheetPaper(singlePiece.widthMm, singlePiece.heightMm);
          if (rec.fitsSingleSheet && rec.paperSize) {
            setPaperSize(rec.paperSize);
          }
        }
      } else {
        setSelectedPieceIds(draft.pieces.map((p) => p.id));
      }
      if (initialPaperSize) {
        setPaperSize(initialPaperSize);
      }
    }
  }, [isOpen, initialPaperSize, initialSelectedPieceId, draft.pieces]);

  // Calculate dynamic grid for selected pieces
  const selectedGrid = useMemo(() => {
    return calculatePiecesTilingGrid(draft, selectedPieceIds, paperSize, 10);
  }, [draft, selectedPieceIds, paperSize]);

  // Toggle individual piece selection
  const handleTogglePiece = (pieceId: string) => {
    setSelectedPieceIds((prev) => {
      if (prev.includes(pieceId)) {
        if (prev.length === 1) {
          info("يجب اختيار قطعة واحدة على الأقل للطباعة");
          return prev;
        }
        return prev.filter((id) => id !== pieceId);
      } else {
        return [...prev, pieceId];
      }
    });
  };

  const handleSelectAll = () => {
    setSelectedPieceIds(draft.pieces.map((p) => p.id));
  };

  const handleSelectOnlyPiece = (pieceId: string) => {
    setSelectedPieceIds([pieceId]);
    const singlePiece = draft.pieces.find((p) => p.id === pieceId);
    if (singlePiece) {
      const rec = getRecommendedSingleSheetPaper(singlePiece.widthMm, singlePiece.heightMm);
      if (rec.fitsSingleSheet && rec.paperSize) {
        setPaperSize(rec.paperSize);
        info(`تم ضبط حجم الورق الموصى به: ${rec.paperSize} لطباعة ورقة واحدة كاملة ✨`);
      }
    }
  };

  const handleDownloadPdf = async () => {
    if (selectedPieceIds.length === 0) {
      error("يرجى تحديد قطعة واحدة على الأقل");
      return;
    }

    try {
      setIsExporting(true);
      const pdf = await generateTiledPdf(draft, {
        paperSize,
        includeCalibrationBox: includeCalibration,
        marginMm: 10,
        selectedPieceIds,
      });

      const pieceSuffix =
        selectedPieceIds.length === draft.pieces.length
          ? "all_pieces"
          : selectedPieceIds.length === 1
          ? selectedPieceIds[0]
          : `${selectedPieceIds.length}_pieces`;

      pdf.save(`PatternAI_${draft.garmentType}_${pieceSuffix}_${paperSize}_100scale.pdf`);
      success(`تم توليد وتحميل ملف PDF (${selectedGrid.totalPages} ص / ${paperSize}) بنجاح!`);
      onClose();
    } catch (e) {
      console.error(e);
      error("حدث خطأ أثناء إنشاء ملف PDF للطباعة");
    } finally {
      setIsExporting(false);
    }
  };

  const handleBrowserPrint = () => {
    if (selectedPieceIds.length === 0) {
      error("يرجى تحديد قطعة واحدة على الأقل");
      return;
    }

    try {
      printDirectlyFromBrowser(draft, paperSize, 10, selectedPieceIds);
      success("جاري فتح نافذة المعاينة والطباعة المباشرة...");
      onClose();
    } catch (e) {
      console.error(e);
      error("تعذر فتح نافذة الطباعة");
    }
  };

  const handleDownloadFullSvg = () => {
    try {
      const svg = renderPatternSvg(draft, {
        cutLines: true,
        seamAllowance: true,
        grainline: true,
        darts: true,
        labels: true,
        dimensions: false,
        grid: false,
        calibrationBox: true,
        annotations: true,
      });

      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `PatternAI_${draft.garmentType}_full.svg`;
      link.click();
      URL.revokeObjectURL(url);
      success("تم تنزيل ملف SVG الكامل عالي الدقة!");
    } catch (e) {
      console.error(e);
      error("فشل تنزيل ملف SVG");
    }
  };

  const handleDownloadSingleSvg = (piece: PatternPiece) => {
    try {
      const svg = renderSinglePieceSvg(piece, undefined, draft.seamAllowanceMm);
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `PatternAI_${draft.garmentType}_${piece.id}.svg`;
      link.click();
      URL.revokeObjectURL(url);
      success(`تم تنزيل SVG لقطعة (${piece.name}) بنجاح!`);
    } catch (e) {
      console.error(e);
      error("فشل تنزيل ملف SVG للقطعة");
    }
  };

  const isAllSelected = selectedPieceIds.length === draft.pieces.length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="خيارات طباعة وتصدير البترون (Print & Export)"
      description="اختاري قطع البترون المراد طباعتها مع التوصية الذكية بالحجم لتوفير الورق"
      maxWidth="lg"
    >
      <div className="space-y-5 text-right">
        {/* SECTION 1: PIECE SELECTOR WITH SMART PAPER RECOMMENDATION */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-xs text-stone-800">
              <Layers className="w-4 h-4 text-teal-700" />
              <span>قطع البترون المتاحة ({draft.pieces.length} أجزاء):</span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleSelectAll}
                className={cn(
                  "font-bold transition-colors",
                  isAllSelected ? "text-teal-700 font-black" : "text-stone-500 hover:text-teal-700"
                )}
              >
                تحديد الكل
              </button>
              <span className="text-stone-300">|</span>
              <span className="text-stone-400 font-mono text-[11px]">
                {selectedPieceIds.length} من {draft.pieces.length} محددة
              </span>
            </div>
          </div>

          {/* Interactive Pieces Cards List */}
          <div className="space-y-2 max-h-60 overflow-y-auto pr-0.5 pl-0.5">
            {draft.pieces.map((piece) => {
              const isSelected = selectedPieceIds.includes(piece.id);
              const pieceGrid = calculatePiecesTilingGrid(draft, [piece.id], paperSize, 10);
              const rec = getRecommendedSingleSheetPaper(piece.widthMm, piece.heightMm);
              const widthCm = Math.round(piece.widthMm / 10);
              const heightCm = Math.round(piece.heightMm / 10);

              return (
                <div
                  key={piece.id}
                  className={cn(
                    "p-3 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 select-none",
                    isSelected
                      ? "bg-teal-50/70 border-teal-600 shadow-sm"
                      : "bg-stone-50/60 border-stone-200 opacity-75 hover:opacity-100 hover:border-stone-300"
                  )}
                >
                  {/* Left: Checkbox & Info */}
                  <div
                    onClick={() => handleTogglePiece(piece.id)}
                    className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                  >
                    <div
                      className={cn(
                        "w-6 h-6 rounded-lg flex items-center justify-center transition-all shrink-0 font-bold text-xs",
                        isSelected
                          ? "bg-teal-700 text-white"
                          : "border-2 border-stone-300 bg-white text-transparent"
                      )}
                    >
                      <Check className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-stone-900 truncate">
                          {piece.name}
                        </span>
                        <span className="text-[10px] font-mono font-bold bg-white px-2 py-0.5 rounded-md border border-stone-200 text-stone-600 shrink-0">
                          قص: {piece.cutCount}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="text-stone-500 font-mono">
                          {widthCm} × {heightCm} سم
                        </span>
                        <span className="text-stone-300">•</span>
                        <span className="font-bold text-stone-700">
                          {pieceGrid.totalPages} صفحات {paperSize}
                        </span>

                        {/* Smart Paper Recommendation Badge */}
                        {rec.fitsSingleSheet && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.5 rounded-md">
                            <Sparkles className="w-3 h-3 text-amber-700" />
                            <span>ينصح بـ {rec.paperSize} (ورقة واحدة فقط)</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Quick Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSelectOnlyPiece(piece.id)}
                      className="text-[11px] font-bold text-teal-800 hover:text-teal-950 bg-white hover:bg-teal-100 px-2.5 py-1 rounded-lg border border-teal-200 transition-colors"
                      title="طباعة هذه القطعة فقط وضبط الحجم المثالي"
                    >
                      هذه فقط
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadSingleSvg(piece)}
                      className="p-1.5 text-stone-600 hover:text-teal-800 hover:bg-white rounded-lg border border-transparent hover:border-stone-200 transition-all"
                      title="تنزيل SVG لهذه القطعة"
                    >
                      <FileCode className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 2: PAPER SIZE & CALIBRATION */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-stone-100">
          <Select
            label="حجم ورق الطباعة"
            value={paperSize}
            onChange={(e) => setPaperSize(e.target.value as PaperSize)}
            options={[
              { value: "A4", label: "📄 ورق A4 القياسي (طابعة منزلية 210×297 مم)" },
              { value: "A3", label: "📑 ورق A3 المكتبي (طابعات المكاتب 297×420 مم)" },
              { value: "A0", label: "📐 ورق A0 الهندسي (طابعات البلوتر 841×1189 مم)" },
              { value: "Letter", label: "📜 ورق Letter الأمريكي (8.5×11 إنش)" },
            ]}
          />

          {/* Dynamic Summary Card */}
          <div className="bg-teal-900 text-white p-3 rounded-2xl flex flex-col justify-center space-y-0.5">
            <span className="text-[11px] text-teal-200 font-bold">ملخص الصفحات المطلوبة:</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black font-mono text-amber-300">
                {selectedGrid.totalPages}
              </span>
              <span className="text-xs font-bold text-teal-100">
                صفحات مقسمة ({selectedPieceIds.length} قطع محددة)
              </span>
            </div>
          </div>
        </div>

        {/* Scale & Calibration Warning */}
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
          <div className="flex items-center gap-2 text-amber-950 font-bold text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>تنبيه هام للقص الدقيق:</span>
          </div>
          <p className="text-[11px] text-amber-900 leading-relaxed">
            عند إرسال الملف للطابعة، تأكدي دائماً من اختيار <strong>"Actual Size"</strong> أو مقياس <strong>"100%"</strong> وتجنبي Fit to Page لضمان دقة السنتيمترات.
          </p>
          <div className="pt-1">
            <label className="flex items-center justify-start gap-2 text-xs font-bold text-amber-950 cursor-pointer">
              <input
                type="checkbox"
                checked={includeCalibration}
                onChange={(e) => setIncludeCalibration(e.target.checked)}
                className="w-4 h-4 text-teal-700 rounded border-stone-300 focus:ring-teal-500 cursor-pointer"
              />
              <span>تضمين مربع المعايرة (5×5 سم) للتأكد بالمسطرة</span>
            </label>
          </div>
        </div>

        {/* SECTION 3: ACTION BUTTONS */}
        <div className="space-y-2.5 pt-1">
          <Button
            variant="amber"
            size="lg"
            className="w-full text-base font-black py-3.5 shadow-md hover:shadow-lg"
            isLoading={isExporting}
            onClick={handleDownloadPdf}
            leftIcon={<Download className="w-5 h-5" />}
          >
            تحميل PDF للقطع المحددة ({selectedGrid.totalPages} صفحات {paperSize})
          </Button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Button
              variant="primary"
              size="md"
              onClick={handleBrowserPrint}
              leftIcon={<Printer className="w-4 h-4" />}
            >
              طباعة مباشرة من المتصفح
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={handleDownloadFullSvg}
              leftIcon={<FileCode className="w-4 h-4" />}
            >
              تنزيل ملف SVG كامل
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
