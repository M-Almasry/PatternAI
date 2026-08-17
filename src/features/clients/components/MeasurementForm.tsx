"use client";

import React, { useState } from "react";
import { Input } from "@/shared/components/Input";
import { Select } from "@/shared/components/Select";
import { Textarea } from "@/shared/components/Textarea";
import { Button } from "@/shared/components/Button";
import { InteractiveMannequin } from "./InteractiveMannequin";
import { useClientDraft } from "../hooks/useClientDraft";
import type { MeasurementKey, MeasurementFormData } from "../types";
import { Sparkles, RotateCcw, Scissors } from "lucide-react";
import { useToast } from "@/shared/components/Toast";

export interface MeasurementFormProps {
  onSubmit: (data: MeasurementFormData) => Promise<void> | void;
  isLoading?: boolean;
  submitLabel?: string;
}

const STANDARD_SIZES: Record<string, Partial<MeasurementFormData>> = {
  "38 (S)": {
    bust: 88,
    waist: 68,
    hips: 94,
    shoulderWidth: 38,
    backLength: 40,
    frontWaistLength: 41,
    sleeveLength: 57,
    armCircumference: 28,
    skirtLength: 62,
    dressLength: 105,
  },
  "40 (M)": {
    bust: 92,
    waist: 72,
    hips: 98,
    shoulderWidth: 39.5,
    backLength: 41,
    frontWaistLength: 42.5,
    sleeveLength: 58,
    armCircumference: 29.5,
    skirtLength: 65,
    dressLength: 110,
  },
  "42 (L)": {
    bust: 96,
    waist: 76,
    hips: 102,
    shoulderWidth: 41,
    backLength: 42,
    frontWaistLength: 44,
    sleeveLength: 59,
    armCircumference: 31,
    skirtLength: 68,
    dressLength: 115,
  },
  "44 (XL)": {
    bust: 102,
    waist: 82,
    hips: 108,
    shoulderWidth: 42.5,
    backLength: 43,
    frontWaistLength: 45.5,
    sleeveLength: 60,
    armCircumference: 33,
    skirtLength: 70,
    dressLength: 120,
  },
};

export function MeasurementForm({
  onSubmit,
  isLoading = false,
  submitLabel = "حفظ ومتابعة لتوليد البترون",
}: MeasurementFormProps) {
  const { formData, updateForm, clearDraft } = useClientDraft();
  const [activeKey, setActiveKey] = useState<MeasurementKey>("bust");
  const [activeTab, setActiveTab] = useState<"basic" | "sleeves" | "lengths">("basic");
  const { success } = useToast();

  const handleFieldFocus = (key: MeasurementKey) => {
    setActiveKey(key);
  };

  const handleNumberChange = (key: keyof MeasurementFormData, val: string) => {
    const parsed = parseFloat(val);
    updateForm({ [key]: isNaN(parsed) ? 0 : parsed });
  };

  const applyPreset = (presetKey: string) => {
    const preset = STANDARD_SIZES[presetKey];
    if (preset) {
      updateForm(preset);
      success(`تم تطبيق مقاس ${presetKey} بنجاح كقاعدة للقياسات`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right Column: Measurement Form Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Quick Presets Bar */}
          <div className="bg-stone-100 p-4 rounded-2xl border border-stone-200 text-right">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-stone-500 font-medium">
                اضغطي لتعبئة القياسات تلقائياً وتعديلها
              </span>
              <div className="flex items-center gap-1.5 text-stone-800 font-bold text-xs">
                <span>المقاسات القياسية الجاهزة</span>
                <Sparkles className="w-4 h-4 text-amber-600" />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {Object.keys(STANDARD_SIZES).map((sizeKey) => (
                <button
                  type="button"
                  key={sizeKey}
                  onClick={() => applyPreset(sizeKey)}
                  className="px-2.5 py-2 text-xs sm:text-sm font-bold bg-white text-stone-800 hover:bg-teal-50 hover:text-teal-900 hover:border-teal-400 border border-stone-200 rounded-xl transition-all shadow-sm active:scale-95 min-h-[44px]"
                >
                  مقاس {sizeKey}
                </button>
              ))}
            </div>
          </div>

          {/* Client Basic Details Card */}
          <div className="bg-white p-5 rounded-2xl border-2 border-stone-200 shadow-sm space-y-4">
            <h3 className="font-bold text-stone-900 text-lg border-b border-stone-100 pb-3 text-right">
              بيانات الزبونة
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="اسم الزبونة"
                placeholder="مثال: أميرة العلي"
                value={formData.name}
                onChange={(e) => updateForm({ name: e.target.value })}
                required
              />
              <Input
                label="رقم الهاتف (اختياري)"
                placeholder="05xxxxxxxx"
                type="tel"
                value={formData.phone || ""}
                onChange={(e) => updateForm({ phone: e.target.value })}
              />
            </div>
          </div>

          {/* Measurement Input Tabs */}
          <div className="bg-white p-5 rounded-2xl border-2 border-stone-200 shadow-sm space-y-5">
            {/* Tab navigation */}
            <div className="flex items-center justify-end gap-1.5 bg-stone-100 p-1.5 rounded-xl border border-stone-200">
              <button
                type="button"
                onClick={() => setActiveTab("lengths")}
                className={`flex-1 py-2 px-3 text-xs sm:text-sm font-bold rounded-lg transition-all min-h-[44px] ${
                  activeTab === "lengths"
                    ? "bg-white text-teal-900 shadow-sm font-black"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                الأطوال ونوع القماش
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("sleeves")}
                className={`flex-1 py-2 px-3 text-xs sm:text-sm font-bold rounded-lg transition-all min-h-[44px] ${
                  activeTab === "sleeves"
                    ? "bg-white text-teal-900 shadow-sm font-black"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                الأكمام والذراع
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("basic")}
                className={`flex-1 py-2 px-3 text-xs sm:text-sm font-bold rounded-lg transition-all min-h-[44px] ${
                  activeTab === "basic"
                    ? "bg-white text-teal-900 shadow-sm font-black"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                القياسات الأساسية للجذع
              </button>
            </div>

            {/* TAB 1: BASIC TORSO */}
            {activeTab === "basic" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in">
                <Input
                  label="محيط الصدر"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={formData.bust || ""}
                  onFocus={() => handleFieldFocus("bust")}
                  onChange={(e) => handleNumberChange("bust", e.target.value)}
                  required
                />
                <Input
                  label="محيط الخصر"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={formData.waist || ""}
                  onFocus={() => handleFieldFocus("waist")}
                  onChange={(e) => handleNumberChange("waist", e.target.value)}
                  required
                />
                <Input
                  label="محيط الأرداف / الورك"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={formData.hips || ""}
                  onFocus={() => handleFieldFocus("hips")}
                  onChange={(e) => handleNumberChange("hips", e.target.value)}
                  required
                />
                <Input
                  label="عرض الكتفين"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={formData.shoulderWidth || ""}
                  onFocus={() => handleFieldFocus("shoulderWidth")}
                  onChange={(e) => handleNumberChange("shoulderWidth", e.target.value)}
                  required
                />
                <Input
                  label="طول الظهر"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={formData.backLength || ""}
                  onFocus={() => handleFieldFocus("backLength")}
                  onChange={(e) => handleNumberChange("backLength", e.target.value)}
                />
                <Input
                  label="طول الصدر للأمام"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={formData.frontWaistLength || ""}
                  onFocus={() => handleFieldFocus("frontWaistLength")}
                  onChange={(e) => handleNumberChange("frontWaistLength", e.target.value)}
                />
                <Input
                  label="ارتفاع الصدر"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={formData.bustHeight || ""}
                  onFocus={() => handleFieldFocus("bustHeight")}
                  onChange={(e) => handleNumberChange("bustHeight", e.target.value)}
                />
                <Input
                  label="المسافة بين نقطتي الصدر"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={formData.bustDistance || ""}
                  onFocus={() => handleFieldFocus("bustDistance")}
                  onChange={(e) => handleNumberChange("bustDistance", e.target.value)}
                />
              </div>
            )}

            {/* TAB 2: SLEEVES & ARMS */}
            {activeTab === "sleeves" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in">
                <Input
                  label="طول الكم"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={formData.sleeveLength || ""}
                  onFocus={() => handleFieldFocus("sleeveLength")}
                  onChange={(e) => handleNumberChange("sleeveLength", e.target.value)}
                />
                <Input
                  label="محيط دوران الذراع"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={formData.armCircumference || ""}
                  onFocus={() => handleFieldFocus("armCircumference")}
                  onChange={(e) => handleNumberChange("armCircumference", e.target.value)}
                />
                <Input
                  label="محيط المعصم"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={formData.wristCircumference || ""}
                  onFocus={() => handleFieldFocus("wristCircumference")}
                  onChange={(e) => handleNumberChange("wristCircumference", e.target.value)}
                />
                <Input
                  label="محيط الرقبة"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={formData.neckCircumference || ""}
                  onFocus={() => handleFieldFocus("neckCircumference")}
                  onChange={(e) => handleNumberChange("neckCircumference", e.target.value)}
                />
              </div>
            )}

            {/* TAB 3: LENGTHS & FABRIC PREFERENCES */}
            {activeTab === "lengths" && (
              <div className="space-y-4 animate-in fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="طول التنورة المرغوب"
                    type="number"
                    step="0.5"
                    unit="سم"
                    value={formData.skirtLength || ""}
                    onFocus={() => handleFieldFocus("skirtLength")}
                    onChange={(e) => handleNumberChange("skirtLength", e.target.value)}
                  />
                  <Input
                    label="طول الفستان الإجمالي"
                    type="number"
                    step="0.5"
                    unit="سم"
                    value={formData.dressLength || ""}
                    onFocus={() => handleFieldFocus("dressLength")}
                    onChange={(e) => handleNumberChange("dressLength", e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="نوع القماش"
                    value={formData.fabricType}
                    onChange={(e) =>
                      updateForm({ fabricType: e.target.value as "woven" | "stretch" })
                    }
                    options={[
                      { value: "woven", label: "قماش عادي غير مطاطي (Woven)" },
                      { value: "stretch", label: "قماش مطاطي / ليكرا (Stretch)" },
                    ]}
                  />
                  <Input
                    label="نسبة التوسيع الهندسي للراحة (Ease)"
                    type="number"
                    step="0.5"
                    unit="سم"
                    helperText="الافتراضي 4 سم للأقمشة العادية، و 0-2 سم للمطاطية"
                    value={formData.easeAllowance}
                    onChange={(e) => handleNumberChange("easeAllowance", e.target.value)}
                  />
                </div>

                <Textarea
                  label="ملاحظات وتفضيلات خاصة بالزبونة"
                  placeholder="مثال: تفضل اتساع خفيف عند الورك، لا تحب الياقات الضيقة..."
                  value={formData.notes || ""}
                  onChange={(e) => updateForm({ notes: e.target.value })}
                />
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={clearDraft}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              مسح المسودة
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              leftIcon={<Scissors className="w-5 h-5" />}
            >
              {submitLabel}
            </Button>
          </div>
        </div>

        {/* Left Column: Interactive Mannequin Diagram (5 cols) */}
        <div className="lg:col-span-5 sticky top-24">
          <InteractiveMannequin
            activeKey={activeKey}
            onSelectKey={(key) => {
              setActiveKey(key);
              if (
                key === "bust" ||
                key === "waist" ||
                key === "hips" ||
                key === "shoulderWidth" ||
                key === "backLength" ||
                key === "frontWaistLength" ||
                key === "bustHeight" ||
                key === "bustDistance"
              ) {
                setActiveTab("basic");
              } else if (
                key === "sleeveLength" ||
                key === "armCircumference" ||
                key === "wristCircumference" ||
                key === "neckCircumference"
              ) {
                setActiveTab("sleeves");
              } else {
                setActiveTab("lengths");
              }
            }}
            values={formData}
            unit={formData.unit === "cm" ? "سم" : "إنش"}
          />
        </div>
      </div>
    </form>
  );
}
