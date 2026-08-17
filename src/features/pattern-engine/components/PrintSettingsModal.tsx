"use client";

import React, { useState } from "react";
import { Modal } from "@/shared/components/Modal";
import { Button } from "@/shared/components/Button";
import { Select } from "@/shared/components/Select";
import { calculateTilingGrid, generateTiledPdf } from "../exporters/pdfTiler";
import type { PatternDraft, PaperSize } from "../types";
import { Download, AlertTriangle } from "lucide-react";
import { useToast } from "@/shared/components/Toast";

export interface PrintSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  draft: PatternDraft;
}

export function PrintSettingsModal({ isOpen, onClose, draft }: PrintSettingsModalProps) {
  const [paperSize, setPaperSize] = useState<PaperSize>("A4");
  const [includeCalibration, setIncludeCalibration] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const { success, error } = useToast();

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
      success(`تم توليد وتحميل ملف PDF مقسم على ${grid.totalPages} صفحة بنجاح!`);
      onClose();
    } catch (e) {
      console.error(e);
      error("حدث خطأ أثناء إنشاء ملف PDF للطباعة");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="إعدادات طباعة البترون (Print & Tiling Settings)"
      description="توليد ملف PDF عالي الدقة مقسم لصفحات للطباعة والقص الفوري بمقياس 100%"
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
              { value: "A3", label: "ورق A3 (طابعات متوسطة 297×420 مم)" },
              { value: "A0", label: "ورق A0 كامل (بلوتر طباعة هندسية بدون تقسيم)" },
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
              صفحة {paperSize}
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
            <span>تنبيه مهم جداً لدقة المقاسات 100%</span>
          </div>
          <p className="text-xs text-amber-800 leading-relaxed">
            عند إرسال الملف للطابعة، تأكدي دائماً من اختيار <strong>"Actual Size"</strong> أو مقياس <strong>"100%"</strong> في برنامج PDF، ولا تختاري "Fit to Page" لكي لا تصغر أبعاد البترون.
          </p>
          <div className="pt-2">
            <label className="flex items-center justify-end gap-2 text-xs font-bold text-amber-950 cursor-pointer">
              <span>تضمين مربع المعايرة (5×5 سم) في الصفحة الأولى للتأكد بالمسطرة</span>
              <input
                type="checkbox"
                checked={includeCalibration}
                onChange={(e) => setIncludeCalibration(e.target.checked)}
                className="w-4 h-4 text-teal-700 rounded border-stone-300 focus:ring-teal-500"
              />
            </label>
          </div>
        </div>

        {/* Export Actions */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <Button variant="outline" onClick={onClose}>
            إلغاء
          </Button>
          <Button
            variant="primary"
            size="lg"
            isLoading={isExporting}
            onClick={handleDownloadPdf}
            leftIcon={<Download className="w-5 h-5" />}
          >
            تحميل ملف PDF للطباعة ({grid.totalPages} صفحات)
          </Button>
        </div>
      </div>
    </Modal>
  );
}
