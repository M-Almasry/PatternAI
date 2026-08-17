"use client";

import React, { useState, useMemo, useEffect } from "react";
import type { ClientWithMeasurements } from "@/features/clients/types";
import {
  generateBasicSkirtPattern,
  generateBodiceBlockPattern,
  generateFlareDressPattern,
  PatternCanvas,
  LayerToggleBar,
  PrintSettingsModal,
  type PatternDraft,
  type SvgLayerVisibility,
  type GarmentType,
} from "@/features/pattern-engine";
import { Select } from "@/shared/components/Select";
import { Input } from "@/shared/components/Input";
import { Button } from "@/shared/components/Button";
import { Scissors, Printer } from "lucide-react";
import { useToast } from "@/shared/components/Toast";

export interface StudioClientWrapperProps {
  clients: ClientWithMeasurements[];
  initialClientId?: string;
  initialGarment?: string;
}

export default function StudioClientWrapper({
  clients,
  initialClientId,
  initialGarment,
}: StudioClientWrapperProps) {
  const [selectedClientId, setSelectedClientId] = useState<string>(
    initialClientId || (clients[0]?.id ?? "")
  );

  const [garmentType, setGarmentType] = useState<GarmentType>(
    (initialGarment as GarmentType) || "basic-skirt"
  );

  // Active client measurements or fallback custom values
  const currentClient = clients.find((c) => c.id === selectedClientId);
  const latestM = currentClient?.measurements[0];

  // Parameters
  const [waist, setWaist] = useState<number>(latestM?.waist ?? 72);
  const [hips, setHips] = useState<number>(latestM?.hips ?? 98);
  const [bust, setBust] = useState<number>(latestM?.bust ?? 92);
  const [shoulder, setShoulder] = useState<number>(latestM?.shoulderWidth ?? 40);
  const [backLength, setBackLength] = useState<number>(latestM?.backLength ?? 41);
  const [skirtLength, setSkirtLength] = useState<number>(latestM?.skirtLength ?? 65);
  const [dressLength, setDressLength] = useState<number>(latestM?.dressLength ?? 110);
  const [flareAngle, setFlareAngle] = useState<number>(0);
  const [seamAllowanceMm, setSeamAllowanceMm] = useState<number>(15);

  // Layer visibility state
  const [layers, setLayers] = useState<SvgLayerVisibility>({
    cutLines: true,
    seamAllowance: true,
    grainline: true,
    darts: true,
    labels: true,
    grid: true,
    calibrationBox: true,
  });

  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const { info } = useToast();

  // Sync state when selected client changes
  useEffect(() => {
    if (latestM) {
      setWaist(latestM.waist);
      setHips(latestM.hips);
      setBust(latestM.bust);
      setShoulder(latestM.shoulderWidth);
      if (latestM.backLength) setBackLength(latestM.backLength);
      if (latestM.skirtLength) setSkirtLength(latestM.skirtLength);
      if (latestM.dressLength) setDressLength(latestM.dressLength);
      info(`تم تحميل قياسات ${currentClient?.name} إلى الاستوديو`);
    }
  }, [selectedClientId]);

  // Generate Pattern Draft reactively
  const currentDraft: PatternDraft = useMemo(() => {
    if (garmentType === "basic-skirt") {
      return generateBasicSkirtPattern({
        waistCm: waist,
        hipsCm: hips,
        skirtLengthCm: skirtLength,
        flareAngleDeg: flareAngle,
        seamAllowanceMm,
      });
    }

    if (garmentType === "bodice-block") {
      return generateBodiceBlockPattern({
        bustCm: bust,
        waistCm: waist,
        backLengthCm: backLength,
        shoulderWidthCm: shoulder,
        seamAllowanceMm,
      });
    }

    return generateFlareDressPattern({
      bustCm: bust,
      waistCm: waist,
      hipsCm: hips,
      backLengthCm: backLength,
      shoulderWidthCm: shoulder,
      dressLengthCm: dressLength,
      seamAllowanceMm,
    });
  }, [
    garmentType,
    waist,
    hips,
    bust,
    shoulder,
    backLength,
    skirtLength,
    dressLength,
    flareAngle,
    seamAllowanceMm,
  ]);

  const clientSelectOptions = [
    { value: "", label: "✏️ استخدام قياسات مخصصة فورية" },
    ...clients.map((c) => ({
      value: c.id,
      label: `👤 ${c.name} (${c.measurements[0] ? `صدر ${c.measurements[0].bust} / خصر ${c.measurements[0].waist}` : "بدون قياس"})`,
    })),
  ];

  return (
    <div className="space-y-6 text-right">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div className="flex items-center gap-3">
          <Button
            variant="amber"
            size="lg"
            onClick={() => setIsPrintModalOpen(true)}
            leftIcon={<Printer className="w-5 h-5" />}
          >
            تجهيز وطباعة PDF (مقسم A4)
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-black text-stone-900">
              استوديو رسم وتفصيل البترونات
            </h1>
            <p className="text-xs text-stone-500">
              معاينة حية للمخطط الهندسي وتقسيم الصفحات للقص الدقيق
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
            <Scissors className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* RIGHT SIDEBAR (4 cols): Garment Selection & Parameter Controls */}
        <div className="lg:col-span-4 space-y-5">
          {/* 1. Client Picker */}
          <div className="bg-white p-5 rounded-3xl border-2 border-stone-200 shadow-sm space-y-3">
            <h3 className="font-bold text-stone-900 text-sm border-b border-stone-100 pb-2">
              1. اختيار الزبونة
            </h3>
            <Select
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              options={clientSelectOptions}
            />
          </div>

          {/* 2. Garment Type Picker */}
          <div className="bg-white p-5 rounded-3xl border-2 border-stone-200 shadow-sm space-y-3">
            <h3 className="font-bold text-stone-900 text-sm border-b border-stone-100 pb-2">
              2. نوع القطعة المراد تفصيلها
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {[
                {
                  id: "basic-skirt",
                  title: "تنورة أساسية (مستقيمة أو A-Line)",
                  desc: "الأمام على ثنية + الخلف قطعتين للسحاب مع بنس",
                },
                {
                  id: "bodice-block",
                  title: "الكورساج / البلوزة الأساسية",
                  desc: "جذع أمامي وخلفي مع بنس الصدر والخصر",
                },
                {
                  id: "a-line-dress",
                  title: "فستان واسع كلاسيكي (A-Line)",
                  desc: "فستان كامل من الكتف حتى الحاشية",
                },
              ].map((item) => {
                const isSelected = garmentType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setGarmentType(item.id as GarmentType)}
                    className={`p-3.5 rounded-2xl border-2 transition-all text-right ${
                      isSelected
                        ? "border-teal-700 bg-teal-50/70 text-teal-950 font-bold"
                        : "border-stone-200 hover:border-stone-300 text-stone-700 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-stone-500 font-normal">
                        {item.desc}
                      </span>
                      <span className="text-sm font-black">{item.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Dynamic Measurement Parameters */}
          <div className="bg-white p-5 rounded-3xl border-2 border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <span className="text-xs text-stone-500">تعديل فوري للبترون</span>
              <h3 className="font-bold text-stone-900 text-sm">
                3. المقاسات والتوسيعات
              </h3>
            </div>

            <div className="space-y-3">
              {(garmentType === "bodice-block" || garmentType === "a-line-dress") && (
                <>
                  <Input
                    label="محيط الصدر"
                    type="number"
                    step="0.5"
                    unit="سم"
                    value={bust}
                    onChange={(e) => setBust(parseFloat(e.target.value) || 0)}
                  />
                  <Input
                    label="عرض الكتفين"
                    type="number"
                    step="0.5"
                    unit="سم"
                    value={shoulder}
                    onChange={(e) => setShoulder(parseFloat(e.target.value) || 0)}
                  />
                  <Input
                    label="طول الظهر"
                    type="number"
                    step="0.5"
                    unit="سم"
                    value={backLength}
                    onChange={(e) => setBackLength(parseFloat(e.target.value) || 0)}
                  />
                </>
              )}

              <Input
                label="محيط الخصر"
                type="number"
                step="0.5"
                unit="سم"
                value={waist}
                onChange={(e) => setWaist(parseFloat(e.target.value) || 0)}
              />

              {(garmentType === "basic-skirt" || garmentType === "a-line-dress") && (
                <Input
                  label="محيط الأرداف / الورك"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={hips}
                  onChange={(e) => setHips(parseFloat(e.target.value) || 0)}
                />
              )}

              {garmentType === "basic-skirt" && (
                <>
                  <Input
                    label="طول التنورة المرغوب"
                    type="number"
                    step="0.5"
                    unit="سم"
                    value={skirtLength}
                    onChange={(e) => setSkirtLength(parseFloat(e.target.value) || 0)}
                  />
                  <Select
                    label="شكل واتساع القصة"
                    value={flareAngle.toString()}
                    onChange={(e) => setFlareAngle(parseInt(e.target.value) || 0)}
                    options={[
                      { value: "0", label: "مستقيمة تماماً (Straight Skirt)" },
                      { value: "5", label: "اتساع خفيف A-Line (5 درجات)" },
                      { value: "10", label: "اتساع متوسط واسع (10 درجات)" },
                    ]}
                  />
                </>
              )}

              {garmentType === "a-line-dress" && (
                <Input
                  label="طول الفستان الإجمالي"
                  type="number"
                  step="0.5"
                  unit="سم"
                  value={dressLength}
                  onChange={(e) => setDressLength(parseFloat(e.target.value) || 0)}
                />
              )}

              <Select
                label="عرض هامش الخياطة (Seam Allowance)"
                value={seamAllowanceMm.toString()}
                onChange={(e) => setSeamAllowanceMm(parseInt(e.target.value) || 15)}
                options={[
                  { value: "10", label: "1.0 سم (للحواف النظيفة والمطاط)" },
                  { value: "15", label: "1.5 سم (القياسي المعتمد للخياطة)" },
                  { value: "20", label: "2.0 سم (هامش عريض للتعديلات)" },
                ]}
              />
            </div>
          </div>
        </div>

        {/* LEFT CANVAS (8 cols): Interactive Pattern Viewport */}
        <div className="lg:col-span-8 space-y-4">
          {/* Layer Control Bar */}
          <LayerToggleBar visibility={layers} onChange={setLayers} />

          {/* SVG Canvas Viewport */}
          <PatternCanvas draft={currentDraft} visibility={layers} />

          {/* Bottom Quick Help Info */}
          <div className="bg-white p-4 rounded-2xl border border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
            <div className="flex items-center gap-2">
              <span className="font-bold text-stone-900">
                {currentDraft.title}
              </span>
              <span>•</span>
              <span>الأبعاد الحقيقية: {currentDraft.totalWidthMm / 10} × {currentDraft.totalHeightMm / 10} سم</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="bg-teal-50 text-teal-800 font-bold px-2 py-1 rounded-md border border-teal-200">
                جاهز للطباعة بدقة 100%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Print & PDF Tiling Settings Modal */}
      <PrintSettingsModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        draft={currentDraft}
      />
    </div>
  );
}
