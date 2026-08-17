"use client";

import React, { useState, useMemo, useEffect } from "react";
import type { ClientWithMeasurements } from "@/features/clients/types";
import {
  generateBasicSkirtPattern,
  generateBodiceBlockPattern,
  generateFlareDressPattern,
  generateBasicSleevePattern,
  generateBasicTrouserPattern,
  generateAbayaKaftanPattern,
  PatternCanvas,
  LayerToggleBar,
  PrintSettingsModal,
  calculateTilingGrid,
  GarmentSelector,
  STANDARD_SIZES,
  MeasurementStepper,
  MeasurementVisualGuide,
  PieceInspector,
  type PatternDraft,
  type SvgLayerVisibility,
  type GarmentType,
  type MeasurementFieldKey,
  type PaperSize,
} from "@/features/pattern-engine";
import { Select } from "@/shared/components/Select";
import { Button } from "@/shared/components/Button";
import {
  Scissors,
  Printer,
  Maximize2,
  Minimize2,
  ChevronRight,
  ChevronLeft,
  Save,
  User,
  SlidersHorizontal,
  Layers,
  Grid,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { useToast } from "@/shared/components/Toast";
import { cn } from "@/shared/utils/cn";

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

  const [selectedPaperSize, setSelectedPaperSize] = useState<PaperSize>("A4");
  const [garmentType, setGarmentType] = useState<GarmentType>(
    (initialGarment as GarmentType) || "a-line-dress"
  );

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeSidebarTab, setActiveSidebarTab] = useState<
    "measurements" | "adjustments" | "pieces" | "tiling"
  >("measurements");
  const [activeField, setActiveField] = useState<MeasurementFieldKey>(null);
  const [isSavingDesign, setIsSavingDesign] = useState(false);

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
  const [sleeveLength, setSleeveLength] = useState<number>(latestM?.sleeveLength ?? 58);
  const [armCircumference, setArmCircumference] = useState<number>(latestM?.armCircumference ?? 30);
  const [wristCircumference, setWristCircumference] = useState<number>(latestM?.wristCircumference ?? 22);
  const [trouserLength, setTrouserLength] = useState<number>(102);
  const [crotchDepth, setCrotchDepth] = useState<number>(26.5);
  const [trouserHemWidth, setTrouserHemWidth] = useState<number>(24);
  const [abayaLength, setAbayaLength] = useState<number>(145);
  const [abayaFlareWidth, setAbayaFlareWidth] = useState<number>(95);
  const [isAbayaOpenFront, setIsAbayaOpenFront] = useState<boolean>(false);
  const [flareAngle, setFlareAngle] = useState<number>(5);
  const [seamAllowanceMm, setSeamAllowanceMm] = useState<number>(15);

  // Layer visibility state
  const [layers, setLayers] = useState<SvgLayerVisibility>({
    cutLines: true,
    seamAllowance: true,
    grainline: true,
    darts: true,
    labels: true,
    dimensions: false,
    grid: true,
    calibrationBox: true,
  });

  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const { info, success, error } = useToast();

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
      if (latestM.sleeveLength) setSleeveLength(latestM.sleeveLength);
      if (latestM.armCircumference) setArmCircumference(latestM.armCircumference);
      if (latestM.wristCircumference) setWristCircumference(latestM.wristCircumference);
      info(`تم تحميل قياسات ${currentClient?.name} إلى الاستوديو`);
    }
  }, [selectedClientId]);

  // Apply ready-made standard size
  const handleApplyStandardSize = (sizeCode: string) => {
    const sz = STANDARD_SIZES.find((s) => s.code === sizeCode);
    if (!sz) return;

    setBust(sz.bust);
    setWaist(sz.waist);
    setHips(sz.hips);
    setShoulder(sz.shoulder);
    setBackLength(sz.backLength);

    info(`تم تطبيق القياسات القياسية الجاهزة للمقاس ${sz.name}`);
  };

  // Reset to initial client or default
  const handleResetMeasurements = () => {
    if (latestM) {
      setWaist(latestM.waist);
      setHips(latestM.hips);
      setBust(latestM.bust);
      setShoulder(latestM.shoulderWidth);
      if (latestM.backLength) setBackLength(latestM.backLength);
      if (latestM.skirtLength) setSkirtLength(latestM.skirtLength);
      if (latestM.dressLength) setDressLength(latestM.dressLength);
      if (latestM.sleeveLength) setSleeveLength(latestM.sleeveLength);
      if (latestM.armCircumference) setArmCircumference(latestM.armCircumference);
      if (latestM.wristCircumference) setWristCircumference(latestM.wristCircumference);
    } else {
      setBust(92);
      setWaist(72);
      setHips(98);
      setShoulder(40);
      setBackLength(41);
      setSkirtLength(65);
      setDressLength(110);
      setSleeveLength(58);
      setArmCircumference(30);
      setWristCircumference(22);
    }
    info("تمت استعادة القياسات الأولية");
  };

  // Generate Pattern Draft reactively across all 6 categories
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

    if (garmentType === "basic-sleeve") {
      return generateBasicSleevePattern({
        armCircumferenceCm: armCircumference,
        sleeveLengthCm: sleeveLength,
        wristCircumferenceCm: wristCircumference,
        bustCm: bust,
        seamAllowanceMm,
      });
    }

    if (garmentType === "womens-trouser") {
      return generateBasicTrouserPattern({
        waistCm: waist,
        hipsCm: hips,
        trouserLengthCm: trouserLength,
        crotchDepthCm: crotchDepth,
        hemWidthCm: trouserHemWidth,
        seamAllowanceMm,
      });
    }

    if (garmentType === "abaya-kaftan") {
      return generateAbayaKaftanPattern({
        bustCm: bust,
        totalLengthCm: abayaLength,
        sleeveLengthCm: sleeveLength + 12,
        flareWidthCm: abayaFlareWidth,
        isOpenFront: isAbayaOpenFront,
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
    sleeveLength,
    armCircumference,
    wristCircumference,
    trouserLength,
    crotchDepth,
    trouserHemWidth,
    abayaLength,
    abayaFlareWidth,
    isAbayaOpenFront,
    flareAngle,
    seamAllowanceMm,
  ]);

  const grid = useMemo(
    () => calculateTilingGrid(currentDraft.totalWidthMm, currentDraft.totalHeightMm, selectedPaperSize, 10),
    [currentDraft.totalWidthMm, currentDraft.totalHeightMm, selectedPaperSize]
  );

  const clientSelectOptions = [
    { value: "", label: "✏️ قياسات يدوية مخصصة بدون حفظ" },
    ...clients.map((c) => ({
      value: c.id,
      label: `👤 ${c.name} (${c.measurements[0] ? `صدر ${c.measurements[0].bust} / خصر ${c.measurements[0].waist}` : "بدون قياس"})`,
    })),
  ];

  const handleSaveDesignToDb = async () => {
    try {
      setIsSavingDesign(true);
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: selectedClientId || null,
          name: `بترون ${currentDraft.title} - ${currentClient?.name || "زبونة مباشرة"}`,
          patternDesignName: garmentType,
          patternOptionsJson: {
            waist,
            hips,
            bust,
            shoulder,
            backLength,
            skirtLength,
            dressLength,
            sleeveLength,
            armCircumference,
            wristCircumference,
            trouserLength,
            crotchDepth,
            trouserHemWidth,
            abayaLength,
            abayaFlareWidth,
            flareAngle,
            seamAllowanceMm,
          },
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "فشل حفظ البترون في قاعدة البيانات");
      }

      success("تم حفظ البترون وسجل القياسات في قاعدة البيانات بنجاح!");
    } catch (e) {
      console.error(e);
      error(e instanceof Error ? e.message : "حدث خطأ أثناء الحفظ");
    } finally {
      setIsSavingDesign(false);
    }
  };

  return (
    <div className="space-y-4 text-right">
      {/* ================= ATELIER TOP MASTER BAR ================= */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-stone-200 shadow-sm space-y-4">
        {/* Row 1: Studio Header & Client Selector & Master Actions */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          {/* Studio Branding & Live Metrics */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-800 text-white flex items-center justify-center font-bold shadow-md shrink-0">
              <Scissors className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-stone-900 leading-tight">
                  استوديو البترونات الهندسي
                </h2>
                <span className="bg-teal-100 text-teal-800 text-[11px] font-mono font-bold px-2 py-0.5 rounded-md">
                  CAD v2.0
                </span>
              </div>
              <p className="text-xs text-stone-500 font-sans">
                {currentDraft.title} • {currentDraft.pieces.length} أجزاء تفصيل • مقياس 100% دقيق
              </p>
            </div>
          </div>

          {/* Client Quick Picker */}
          <div className="flex items-center gap-2 w-full lg:w-auto">
            <div className="min-w-[240px] flex-1">
              <Select
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                options={clientSelectOptions}
              />
            </div>
          </div>

          {/* Action CTAs: Print, Save & Fullscreen */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end">
            <Button
              variant="amber"
              size="md"
              onClick={() => setIsPrintModalOpen(true)}
              leftIcon={<Printer className="w-4 h-4" />}
            >
              طباعة PDF مقسم ({grid.totalPages} ص)
            </Button>

            <Button
              variant="primary"
              size="md"
              isLoading={isSavingDesign}
              onClick={handleSaveDesignToDb}
              leftIcon={<Save className="w-4 h-4" />}
            >
              حفظ البترون
            </Button>

            <Button
              variant="outline"
              size="md"
              onClick={() => setIsFullscreen(!isFullscreen)}
              leftIcon={isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            >
              {isFullscreen ? "نافذة عادية" : "ملء الشاشة"}
            </Button>
          </div>
        </div>

        {/* Row 2: Visual Garment Type Cards with Size Presets */}
        <div className="pt-2 border-t border-stone-100">
          <GarmentSelector
            value={garmentType}
            onChange={setGarmentType}
            onApplyStandardSize={handleApplyStandardSize}
          />
        </div>
      </div>

      {/* ================= MAIN CAD WORKBENCH ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start relative">
        {/* CENTER / LEFT WORKSPACE (8 or 12 cols): High-Resolution Canvas */}
        <div
          className={cn(
            "transition-all duration-300 space-y-3",
            isSidebarOpen ? "lg:col-span-8" : "lg:col-span-12"
          )}
        >
          {/* Quick Header Bar for Canvas: Dock Toggle + Layer Toggle Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-50 shadow-sm transition-all min-h-[44px]"
            >
              {isSidebarOpen ? <ChevronRight className="w-4 h-4 text-teal-700" /> : <ChevronLeft className="w-4 h-4 text-teal-700" />}
              <span>{isSidebarOpen ? "إخفاء لوحة الأدوات الجانبية" : "إظهار لوحة الأدوات والقياسات"}</span>
            </button>

            <LayerToggleBar visibility={layers} onChange={setLayers} />
          </div>

          {/* Interactive Pro CAD Canvas */}
          <PatternCanvas
            draft={currentDraft}
            visibility={layers}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
          />
        </div>

        {/* ================= RIGHT DOCK (4 cols): Pro Tools, Measurements & Inspector ================= */}
        {isSidebarOpen && (
          <div className="lg:col-span-4 bg-white rounded-3xl border-2 border-stone-200 shadow-sm overflow-hidden sticky top-24 space-y-4">
            {/* Dock Tab Selector */}
            <div className="grid grid-cols-4 bg-stone-100 p-1.5 border-b border-stone-200 text-center text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveSidebarTab("measurements")}
                className={cn(
                  "py-2.5 px-1.5 rounded-xl transition-all min-h-[44px] flex flex-col items-center justify-center gap-0.5",
                  activeSidebarTab === "measurements"
                    ? "bg-white text-teal-900 shadow-sm font-black"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                <User className="w-3.5 h-3.5" />
                <span className="text-[11px]">القياسات</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSidebarTab("adjustments")}
                className={cn(
                  "py-2.5 px-1.5 rounded-xl transition-all min-h-[44px] flex flex-col items-center justify-center gap-0.5",
                  activeSidebarTab === "adjustments"
                    ? "bg-white text-teal-900 shadow-sm font-black"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="text-[11px]">القصة</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSidebarTab("pieces")}
                className={cn(
                  "py-2.5 px-1.5 rounded-xl transition-all min-h-[44px] flex flex-col items-center justify-center gap-0.5",
                  activeSidebarTab === "pieces"
                    ? "bg-white text-teal-900 shadow-sm font-black"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="text-[11px]">القطع ({currentDraft.pieces.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSidebarTab("tiling")}
                className={cn(
                  "py-2.5 px-1.5 rounded-xl transition-all min-h-[44px] flex flex-col items-center justify-center gap-0.5",
                  activeSidebarTab === "tiling"
                    ? "bg-white text-teal-900 shadow-sm font-black"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                <Grid className="w-3.5 h-3.5" />
                <span className="text-[11px]">A4 ({grid.totalPages})</span>
              </button>
            </div>

            {/* TAB CONTENT AREA */}
            {activeSidebarTab === "measurements" ? (
              /* ================= TAB 1: Measurements & Mannequin (Pinned Top + Scrollable Body) ================= */
              <div className="flex flex-col h-[calc(100vh-230px)] min-h-[560px] p-4 gap-3">
                {/* 1. FIXED PINNED MANNEQUIN */}
                <div className="shrink-0">
                  <MeasurementVisualGuide
                    garmentType={garmentType}
                    activeField={activeField}
                  />
                </div>

                {/* 2. FIXED SECTION HEADER */}
                <div className="flex items-center justify-between px-1 pt-1 border-t border-stone-100 shrink-0">
                  <span className="text-xs font-bold text-stone-700">
                    تعديل السنتيمترات المباشر:
                  </span>
                  <button
                    type="button"
                    onClick={handleResetMeasurements}
                    className="text-[11px] font-bold text-stone-500 hover:text-teal-700 flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>استعادة الأولية</span>
                  </button>
                </div>

                {/* 3. SCROLLABLE MEASUREMENT INPUTS */}
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 pl-1">
                  {/* Torso / Upper Body measurements */}
                  {(garmentType === "bodice-block" ||
                    garmentType === "a-line-dress" ||
                    garmentType === "abaya-kaftan") && (
                    <>
                      <MeasurementStepper
                        label="محيط الصدر (Bust)"
                        value={bust}
                        onChange={setBust}
                        onFocus={() => setActiveField("bust")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "bust"}
                        helperText="أعرض نقطة بالصدر"
                      />
                      <MeasurementStepper
                        label="عرض الكتفين (Shoulders)"
                        value={shoulder}
                        onChange={setShoulder}
                        onFocus={() => setActiveField("shoulder")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "shoulder"}
                        helperText="من عظمة الكتف للكتف"
                      />
                      <MeasurementStepper
                        label="طول الظهر (Back Length)"
                        value={backLength}
                        onChange={setBackLength}
                        onFocus={() => setActiveField("backLength")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "backLength"}
                        helperText="من الرقبة حتى الخصر"
                      />
                    </>
                  )}

                  {/* Waist & Hips */}
                  {(garmentType === "basic-skirt" ||
                    garmentType === "bodice-block" ||
                    garmentType === "a-line-dress" ||
                    garmentType === "womens-trouser") && (
                    <MeasurementStepper
                      label="محيط الخصر (Waist)"
                      value={waist}
                      onChange={setWaist}
                      onFocus={() => setActiveField("waist")}
                      onBlur={() => setActiveField(null)}
                      highlighted={activeField === "waist"}
                      helperText="أضيق منطقة فوق السرة"
                    />
                  )}

                  {(garmentType === "basic-skirt" ||
                    garmentType === "a-line-dress" ||
                    garmentType === "womens-trouser") && (
                    <MeasurementStepper
                      label="محيط الأرداف / الورك (Hips)"
                      value={hips}
                      onChange={setHips}
                      onFocus={() => setActiveField("hips")}
                      onBlur={() => setActiveField(null)}
                      highlighted={activeField === "hips"}
                      helperText="أعرض محيط بالوركين"
                    />
                  )}

                  {/* Dress Length */}
                  {garmentType === "a-line-dress" && (
                    <MeasurementStepper
                      label="طول الفستان الكلي"
                      value={dressLength}
                      onChange={setDressLength}
                      onFocus={() => setActiveField("dressLength")}
                      onBlur={() => setActiveField(null)}
                      highlighted={activeField === "dressLength"}
                      helperText="من الكتف حتى الحافة"
                    />
                  )}

                  {/* Skirt Length */}
                  {garmentType === "basic-skirt" && (
                    <MeasurementStepper
                      label="طول التنورة الكلي"
                      value={skirtLength}
                      onChange={setSkirtLength}
                      onFocus={() => setActiveField("skirtLength")}
                      onBlur={() => setActiveField(null)}
                      highlighted={activeField === "skirtLength"}
                      helperText="من الخصر حتى الأسفل"
                    />
                  )}

                  {/* Sleeve specific measurements */}
                  {garmentType === "basic-sleeve" && (
                    <>
                      <MeasurementStepper
                        label="محيط دوران العضلة (Arm)"
                        value={armCircumference}
                        onChange={setArmCircumference}
                        onFocus={() => setActiveField("armCircumference")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "armCircumference"}
                      />
                      <MeasurementStepper
                        label="طول الكم المطلوب"
                        value={sleeveLength}
                        onChange={setSleeveLength}
                        onFocus={() => setActiveField("sleeveLength")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "sleeveLength"}
                      />
                      <MeasurementStepper
                        label="محيط المعصم / الأسورة"
                        value={wristCircumference}
                        onChange={setWristCircumference}
                        onFocus={() => setActiveField("wristCircumference")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "wristCircumference"}
                      />
                    </>
                  )}

                  {/* Trouser specific measurements */}
                  {garmentType === "womens-trouser" && (
                    <>
                      <MeasurementStepper
                        label="طول البنطلون الكلي"
                        value={trouserLength}
                        onChange={setTrouserLength}
                        onFocus={() => setActiveField("trouserLength")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "trouserLength"}
                      />
                      <MeasurementStepper
                        label="عمق الحِجر / السرج (Crotch)"
                        value={crotchDepth}
                        onChange={setCrotchDepth}
                        onFocus={() => setActiveField("crotchDepth")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "crotchDepth"}
                      />
                      <MeasurementStepper
                        label="اتساع فتحة القدم (Hem)"
                        value={trouserHemWidth}
                        onChange={setTrouserHemWidth}
                        onFocus={() => setActiveField("trouserHemWidth")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "trouserHemWidth"}
                      />
                    </>
                  )}

                  {/* Abaya specific measurements */}
                  {garmentType === "abaya-kaftan" && (
                    <>
                      <MeasurementStepper
                        label="طول العباية الكلي"
                        value={abayaLength}
                        onChange={setAbayaLength}
                        onFocus={() => setActiveField("abayaLength")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "abayaLength"}
                      />
                      <MeasurementStepper
                        label="طول الكم من الرقبة"
                        value={sleeveLength + 12}
                        onChange={(val) => setSleeveLength(val - 12)}
                        onFocus={() => setActiveField("sleeveLength")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "sleeveLength"}
                      />
                      <MeasurementStepper
                        label="اتساع الكلوش السفلي للعباية"
                        value={abayaFlareWidth}
                        onChange={setAbayaFlareWidth}
                        onFocus={() => setActiveField("abayaFlareWidth")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "abayaFlareWidth"}
                      />
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 space-y-4 max-h-[calc(100vh-230px)] overflow-y-auto">

              {/* ================= TAB 2: Fit & Flare Adjustments ================= */}
              {activeSidebarTab === "adjustments" && (
                <div className="space-y-4 animate-in fade-in">
                  {/* Seam Allowance Chip Selector */}
                  <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-2">
                    <label className="text-xs font-bold text-stone-800 block">
                      عرض هامش الخياطة (Seam Allowance)
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { value: 10, label: "1.0 سم (للحواف)" },
                        { value: 15, label: "1.5 سم (قياسي)" },
                        { value: 20, label: "2.0 سم (عريض)" },
                      ].map((chip) => (
                        <button
                          key={chip.value}
                          type="button"
                          onClick={() => setSeamAllowanceMm(chip.value)}
                          className={cn(
                            "py-2 px-1 text-xs font-bold rounded-xl border transition-all select-none",
                            seamAllowanceMm === chip.value
                              ? "bg-teal-700 text-white border-teal-700 shadow-sm"
                              : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                          )}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Skirt Flare Angle */}
                  {garmentType === "basic-skirt" && (
                    <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-2">
                      <label className="text-xs font-bold text-stone-800 block">
                        اتساع قصة التنورة (Silhouette)
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { val: 0, label: "مستقيمة (Straight)" },
                          { val: 5, label: "إيفازيه خفيف (5°)" },
                          { val: 10, label: "واسعة كلوش (10°)" },
                        ].map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() => setFlareAngle(opt.val)}
                            className={cn(
                              "py-2 px-1 text-xs font-bold rounded-xl border transition-all select-none text-center",
                              flareAngle === opt.val
                                ? "bg-teal-700 text-white border-teal-700 shadow-sm"
                                : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Abaya Front Style */}
                  {garmentType === "abaya-kaftan" && (
                    <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-2">
                      <label className="text-xs font-bold text-stone-800 block">
                        طريقة إغلاق العباية
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setIsAbayaOpenFront(false)}
                          className={cn(
                            "py-2.5 px-2 text-xs font-bold rounded-xl border transition-all select-none text-center",
                            !isAbayaOpenFront
                              ? "bg-teal-700 text-white border-teal-700 shadow-sm"
                              : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                          )}
                        >
                          مسكرة على مثني
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsAbayaOpenFront(true)}
                          className={cn(
                            "py-2.5 px-2 text-xs font-bold rounded-xl border transition-all select-none text-center",
                            isAbayaOpenFront
                              ? "bg-teal-700 text-white border-teal-700 shadow-sm"
                              : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                          )}
                        >
                          مفتوحة للأزرار والسجاف
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Professional Tailoring Tips */}
                  <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 leading-relaxed space-y-1.5">
                    <div className="flex items-center gap-1.5 font-bold text-amber-950">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>نصائح الخياطة الهندسية:</span>
                    </div>
                    <p>
                      يتم حساب خطوط النسيج (Grainlines) وبنس الصدر والخصر تلقائياً لضمان اتزان القطعة ومنع التفاف القماش أثناء القص والخياطة.
                    </p>
                  </div>
                </div>
              )}

              {/* ================= TAB 3: Pieces Inspector & Fabric Yardage ================= */}
              {activeSidebarTab === "pieces" && (
                <div className="animate-in fade-in">
                  <PieceInspector draft={currentDraft} />
                </div>
              )}

              {/* ================= TAB 4: Tiling Map Preview ================= */}
              {activeSidebarTab === "tiling" && (
                <div className="space-y-4 animate-in fade-in">
                  {/* Paper Size Selector Dropdown */}
                  <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border-2 border-stone-200 shadow-sm">
                    <label className="text-xs font-bold text-stone-800 block">
                      حجم ورق الطباعة (Paper Size):
                    </label>
                    <select
                      value={selectedPaperSize}
                      onChange={(e) => setSelectedPaperSize(e.target.value as PaperSize)}
                      className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-700 min-h-[42px] cursor-pointer"
                    >
                      <option value="A4">📄 ورق A4 القياسي (210×297 مم) - الطابعات المنزلية</option>
                      <option value="A3">📑 ورق A3 المكتبي (297×420 مم) - طابعات المشاغل</option>
                      <option value="A0">📐 ورق A0 الهندسي (841×1189 مم) - طابعات البلوتر</option>
                      <option value="Letter">📜 ورق Letter الأمريكي (215.9×279.4 مم)</option>
                    </select>
                  </div>

                  <div className="p-3.5 bg-stone-100 rounded-2xl text-center space-y-1">
                    <span className="text-xs text-stone-500 font-medium">مخطط تقسيم الورق:</span>
                    <p className="font-bold text-teal-900 text-base">
                      {grid.columns} أعمدة × {grid.rows} صفوف ({grid.totalPages} صفحات {selectedPaperSize})
                    </p>
                  </div>

                  {/* Visual Grid Map */}
                  <div
                    className="grid gap-1.5 p-3 bg-stone-200/70 rounded-2xl border border-stone-300 max-h-52 overflow-y-auto"
                    style={{
                      gridTemplateColumns: `repeat(${grid.columns}, minmax(0, 1fr))`,
                    }}
                  >
                    {Array.from({ length: grid.totalPages }).map((_, idx) => {
                      const r = Math.floor(idx / grid.columns);
                      const c = idx % grid.columns;
                      const rowLetter = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"][r] || `R${r + 1}`;
                      const tileId = `${rowLetter}${c + 1}`;

                      return (
                        <div
                          key={idx}
                          className="aspect-[1/1.4] bg-white border border-stone-300 rounded-lg p-1 flex flex-col items-center justify-center text-[10px] font-bold text-stone-700 shadow-sm hover:border-teal-500 transition-colors"
                        >
                          <span className="font-mono text-teal-800">{tileId}</span>
                          <span className="text-[8px] text-stone-400 font-normal">ص {idx + 1}</span>
                        </div>
                      );
                    })}
                  </div>

                  <Button
                    variant="amber"
                    size="lg"
                    className="w-full"
                    onClick={() => setIsPrintModalOpen(true)}
                    leftIcon={<Printer className="w-4 h-4" />}
                  >
                    تجهيز وطباعة PDF ({selectedPaperSize})
                  </Button>
                </div>
              )}
            </div>
            )}
          </div>
        )}
      </div>

      {/* Print Settings Modal */}
      <PrintSettingsModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        draft={currentDraft}
        initialPaperSize={selectedPaperSize}
      />
    </div>
  );
}
