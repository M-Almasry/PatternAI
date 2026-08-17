"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/shared/components/Modal";
import { Button } from "@/shared/components/Button";
import { Select } from "@/shared/components/Select";
import {
  calculateTilingGrid,
  generateTiledPdf,
  printDirectlyFromBrowser,
} from "../exporters/pdfTiler";
import { renderPatternSvg } from "../exporters/svgRenderer";
import type { PatternDraft, PaperSize } from "../types";
import { Download, AlertTriangle, Printer, FileCode } from "lucide-react";
import { useToast } from "@/shared/components/Toast";

export interface PrintSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  draft: PatternDraft;
  initialPaperSize?: PaperSize;
}

export function PrintSettingsModal({
  isOpen,
  onClose,
  draft,
  initialPaperSize = "A4",
}: PrintSettingsModalProps) {
  const [paperSize, setPaperSize] = useState<PaperSize>(initialPaperSize);
  const [includeCalibration, setIncludeCalibration] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const { success, error } = useToast();

  useEffect(() => {
    if (isOpen && initialPaperSize) {
      setPaperSize(initialPaperSize);
    }
  }, [isOpen, initialPaperSize]);

  const grid = calculateTilingGrid(draft.totalWidthMm, draft.totalHeightMm, paperSize, 10);

  const handleDownloadPdf = async () => {
    try {
      setIsExporting(true);
      const pdf = await generateTiledPdf(draft, {
        paperSize,
        includeCalibrationBox: includeCalibration,
        marginMm: 10,
      });

      pdf.save(`PatternAI_${draft.garmentType}_${paperSize}_100scale.pdf`);
      success(`تم توليد وتحميل ملف PDF مقسم على ${grid.totalPages} صفحة (${paperSize}) بنجاح!`);
      onClose();
    } catch (e) {
      console.error(e);
      error("حدث خطأ أثناء إنشاء ملف PDF للطباعة");
    } finally {
      setIsExporting(false);
    }
  };

  const handleBrowserPrint = () => {
    try {
      printDirectlyFromBrowser(draft, paperSize, 10);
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
        grid: false,
        calibrationBox: true,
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="خيارات طباعة وتصدير البترون (Print & Export)"
      description="توليد ملفات الطباعة بمقياس 100% حقيقي بدون أي تصغير"
      maxWidth="lg"
    >
      <div className="space-y-6 text-right">
        {/* Paper Size Choice */}
        <div className="space-y-2">
          <Select
            label="حجم ورق الطباعة"
            value={paperSize}
            onChange={(e) => setPaperSize(e.target.value as PaperSize)}
            options={[
              { value: "A4", label: "ورق A4 القياسي (طابعة منزلية عادية 210×297 مم)" },
              { value: "A3", label: "ورق A3 المكتبي (طابعات المكاتب والمشاغل 297×420 مم)" },
              { value: "A0", label: "ورق A0 الهندسي (طابعات البلوتر الكبيرة 841×1189 مم)" },
              { value: "Letter", label: "ورق Letter الأمريكي (8.5×11 إنش)" },
            ]}
          />
        </div>

        {/* Tiling Summary Badge */}
        <div className="bg-stone-100 p-4 rounded-2xl border border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black font-mono text-teal-800">
              {grid.totalPages}
            </span>
            <span className="text-sm font-bold text-stone-700">
              صفحات مقسمة جاهزة للقص ({paperSize})
            </span>
          </div>
          <div className="text-left text-xs text-stone-500 font-mono">
            <span>{grid.columns} أعمدة × {grid.rows} صفوف</span>
          </div>
        </div>

        {/* Scale & Calibration Warning */}
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>تنبيه هام جداً لمطابقة المقاسات 100%</span>
          </div>
          <p className="text-xs text-amber-800 leading-relaxed">
            عند إرسال الملف للطابعة، تأكدي دائماً من اختيار <strong>"Actual Size"</strong> أو مقياس <strong>"100%"</strong> في خيارات الطابعة، وتجنبي اختيار Fit to Page لضمان دقة السنتيمترات على القماش.
          </p>
          <div className="pt-2">
            <label className="flex items-center justify-end gap-2 text-xs font-bold text-amber-950 cursor-pointer">
              <span>تضمين مربع المعايرة (5×5 سم) في أول صفحة للتأكد بالمسطرة</span>
              <input
                type="checkbox"
                checked={includeCalibration}
                onChange={(e) => setIncludeCalibration(e.target.checked)}
                className="w-4 h-4 text-teal-700 rounded border-stone-300 focus:ring-teal-500"
              />
            </label>
          </div>
        </div>

        {/* Action Buttons: PDF, Browser Print, SVG */}
        <div className="space-y-3 pt-2">
          <Button
            variant="amber"
            size="lg"
            className="w-full"
            isLoading={isExporting}
            onClick={handleDownloadPdf}
            leftIcon={<Download className="w-5 h-5" />}
          >
            تحميل ملف PDF مقسم للطباعة ({grid.totalPages} صفحات {paperSize})
          </Button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
