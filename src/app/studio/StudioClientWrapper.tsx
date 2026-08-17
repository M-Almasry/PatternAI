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
  type PatternDraft,
  type SvgLayerVisibility,
  type GarmentType,
} from "@/features/pattern-engine";
import { Select } from "@/shared/components/Select";
import { Input } from "@/shared/components/Input";
import { Button } from "@/shared/components/Button";
import {
  Scissors,
  Printer,
  Maximize2,
  Minimize2,
  ChevronRight,
  ChevronLeft,
  Save,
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

  const [garmentType, setGarmentType] = useState<GarmentType>(
    (initialGarment as GarmentType) || "basic-skirt"
  );

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeSidebarTab, setActiveSidebarTab] = useState<"measurements" | "adjustments" | "layers" | "tiling">("measurements");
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
        sleeveLengthCm: sleeveLength + 12, // From neck point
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
    () => calculateTilingGrid(currentDraft.totalWidthMm, currentDraft.totalHeightMm, "A4", 10),
    [currentDraft.totalWidthMm, currentDraft.totalHeightMm]
  );

  const clientSelectOptions = [
    { value: "", label: "✏️ استخدام قياسات مخصصة فورية" },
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
      {/* Top Pro Studio Action Bar */}
      <div className="bg-white p-4 rounded-3xl border-2 border-stone-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left Actions: Print & Save & Fullscreen */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-between md:justify-start">
          <Button
            variant="amber"
            size="lg"
            onClick={() => setIsPrintModalOpen(true)}
            leftIcon={<Printer className="w-5 h-5" />}
          >
            تجهيز وطباعة PDF ({grid.totalPages} صفحات A4)
          </Button>

          <Button
            variant="primary"
            size="md"
            isLoading={isSavingDesign}
            onClick={handleSaveDesignToDb}
            leftIcon={<Save className="w-4 h-4" />}
          >
            حفظ في قاعدة البيانات
          </Button>

          <Button
            variant="outline"
            size="md"
            onClick={() => setIsFullscreen(!isFullscreen)}
            leftIcon={isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          >
            {isFullscreen ? "شاشة عادية" : "شاشة كاملة"}
          </Button>
        </div>

        {/* Center: Garment Type Switcher (All 6 Master Slopers) */}
        <div className="flex items-center gap-1.5 bg-stone-100 p-1.5 rounded-2xl border border-stone-200 w-full md:w-auto overflow-x-auto">
          {[
            { id: "a-line-dress", label: "فستان واسع (Dress)" },
            { id: "bodice-block", label: "كورساج بلوزة (Bodice)" },
            { id: "basic-skirt", label: "تنورة أساسية (Skirt)" },
            { id: "basic-sleeve", label: "الأكمام (Sleeves)" },
            { id: "womens-trouser", label: "بنطلون نسائي (Pants)" },
            { id: "abaya-kaftan", label: "عباية وقفطان (Abaya)" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setGarmentType(item.id as GarmentType)}
              className={cn(
                "px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all whitespace-nowrap min-h-[40px]",
                garmentType === item.id
                  ? "bg-teal-700 text-white shadow-sm"
                  : "text-stone-700 hover:text-stone-900 hover:bg-stone-200"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Right: Studio Title */}
        <div className="hidden lg:flex items-center gap-3">
          <div>
            <h2 className="text-xl font-black text-stone-900 leading-tight">
              استوديو البترونات الهندسي
            </h2>
            <p className="text-xs text-stone-500 font-mono">
              Haute-Couture CAD Pattern Studio
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
            <Scissors className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main CAD Studio Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start relative">
        {/* CENTER / LEFT WORKSPACE (8 or 12 cols): High-Resolution Canvas */}
        <div
          className={cn(
            "transition-all duration-300 space-y-3",
            isSidebarOpen ? "lg:col-span-8" : "lg:col-span-12"
          )}
        >
          {/* Layer Quick Bar */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-50 shadow-sm"
            >
              {isSidebarOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              <span>{isSidebarOpen ? "إخفاء لوحة الأدوات" : "إظهار لوحة الأدوات والقياسات"}</span>
            </button>

            <LayerToggleBar visibility={layers} onChange={setLayers} />
          </div>

          {/* Interactive Pro Canvas */}
          <PatternCanvas
            draft={currentDraft}
            visibility={layers}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
          />
        </div>

        {/* FAR RIGHT DOCK (4 cols): Pro Tools, Measurements & Tiling Map */}
        {isSidebarOpen && (
          <div className="lg:col-span-4 bg-white rounded-3xl border-2 border-stone-200 shadow-sm overflow-hidden sticky top-24 space-y-4">
            {/* Dock Tab Selector */}
            <div className="grid grid-cols-3 bg-stone-100 p-1.5 border-b border-stone-200 text-center text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveSidebarTab("measurements")}
                className={cn(
                  "py-2.5 px-2 rounded-xl transition-all min-h-[40px]",
                  activeSidebarTab === "measurements"
                    ? "bg-white text-teal-900 shadow-sm font-black"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                القياسات والزبونة
              </button>

              <button
                type="button"
                onClick={() => setActiveSidebarTab("adjustments")}
                className={cn(
                  "py-2.5 px-2 rounded-xl transition-all min-h-[40px]",
                  activeSidebarTab === "adjustments"
                    ? "bg-white text-teal-900 shadow-sm font-black"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                خيارات القصة
              </button>

              <button
                type="button"
                onClick={() => setActiveSidebarTab("tiling")}
                className={cn(
                  "py-2.5 px-2 rounded-xl transition-all min-h-[40px]",
                  activeSidebarTab === "tiling"
                    ? "bg-white text-teal-900 shadow-sm font-black"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                خريطة A4 ({grid.totalPages})
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[calc(100vh-250px)] overflow-y-auto">
              {/* TAB 1: Client & Measurements */}
              {activeSidebarTab === "measurements" && (
                <div className="space-y-4 animate-in fade-in">
                  <Select
                    label="اختيار زبونة مسجلة"
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                    options={clientSelectOptions}
                  />

                  <div className="border-t border-stone-100 pt-3 space-y-3">
                    <h4 className="text-xs font-bold text-stone-500">
                      القياسات الهندسية للقطعة:
                    </h4>

                    {/* Torso / Upper Body measurements */}
                    {(garmentType === "bodice-block" ||
                      garmentType === "a-line-dress" ||
                      garmentType === "abaya-kaftan") && (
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

                    {/* Waist & Hips */}
                    {(garmentType === "basic-skirt" ||
                      garmentType === "bodice-block" ||
                      garmentType === "a-line-dress" ||
                      garmentType === "womens-trouser") && (
                      <Input
                        label="محيط الخصر"
                        type="number"
                        step="0.5"
                        unit="سم"
                        value={waist}
                        onChange={(e) => setWaist(parseFloat(e.target.value) || 0)}
                      />
                    )}

                    {(garmentType === "basic-skirt" ||
                      garmentType === "a-line-dress" ||
                      garmentType === "womens-trouser") && (
                      <Input
                        label="محيط الأرداف / الورك"
                        type="number"
                        step="0.5"
                        unit="سم"
                        value={hips}
                        onChange={(e) => setHips(parseFloat(e.target.value) || 0)}
                      />
                    )}

                    {/* Sleeve specific measurements */}
                    {garmentType === "basic-sleeve" && (
                      <>
                        <Input
                          label="محيط دوران العضلة / الذراع"
                          type="number"
                          step="0.5"
                          unit="سم"
                          value={armCircumference}
                          onChange={(e) => setArmCircumference(parseFloat(e.target.value) || 0)}
                        />
                        <Input
                          label="طول الكم المرغوب"
                          type="number"
                          step="0.5"
                          unit="سم"
                          value={sleeveLength}
                          onChange={(e) => setSleeveLength(parseFloat(e.target.value) || 0)}
                        />
                        <Input
                          label="محيط المعصم / فتحة الأسورة"
                          type="number"
                          step="0.5"
                          unit="سم"
                          value={wristCircumference}
                          onChange={(e) => setWristCircumference(parseFloat(e.target.value) || 0)}
                        />
                      </>
                    )}

                    {/* Trouser specific measurements */}
                    {garmentType === "womens-trouser" && (
                      <>
                        <Input
                          label="طول البنطلون الكلي"
                          type="number"
                          step="0.5"
                          unit="سم"
                          value={trouserLength}
                          onChange={(e) => setTrouserLength(parseFloat(e.target.value) || 0)}
                        />
                        <Input
                          label="عمق الحِجر / السرج (Crotch Depth)"
                          type="number"
                          step="0.5"
                          unit="سم"
                          value={crotchDepth}
                          onChange={(e) => setCrotchDepth(parseFloat(e.target.value) || 0)}
                        />
                        <Input
                          label="اتساع فتحة القدم السفلية (Hem)"
                          type="number"
                          step="0.5"
                          unit="سم"
                          value={trouserHemWidth}
                          onChange={(e) => setTrouserHemWidth(parseFloat(e.target.value) || 0)}
                        />
                      </>
                    )}

                    {/* Abaya specific measurements */}
                    {garmentType === "abaya-kaftan" && (
                      <>
                        <Input
                          label="طول العباية الكلي من الكتف"
                          type="number"
                          step="0.5"
                          unit="سم"
                          value={abayaLength}
                          onChange={(e) => setAbayaLength(parseFloat(e.target.value) || 0)}
                        />
                        <Input
                          label="طول الكم من الرقبة للرسغ"
                          type="number"
                          step="0.5"
                          unit="سم"
                          value={sleeveLength + 12}
                          onChange={(e) => setSleeveLength((parseFloat(e.target.value) || 70) - 12)}
                        />
                        <Input
                          label="اتساع الكلوش السفلي للعباية"
                          type="number"
                          step="0.5"
                          unit="سم"
                          value={abayaFlareWidth}
                          onChange={(e) => setAbayaFlareWidth(parseFloat(e.target.value) || 0)}
                        />
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: Fit & Flare Adjustments */}
              {activeSidebarTab === "adjustments" && (
                <div className="space-y-4 animate-in fade-in">
                  {garmentType === "basic-skirt" && (
                    <>
                      <Input
                        label="طول التنورة الكلي"
                        type="number"
                        step="0.5"
                        unit="سم"
                        value={skirtLength}
                        onChange={(e) => setSkirtLength(parseFloat(e.target.value) || 0)}
                      />
                      <Select
                        label="اتساع القصة (A-Line)"
                        value={flareAngle.toString()}
                        onChange={(e) => setFlareAngle(parseInt(e.target.value) || 0)}
                        options={[
                          { value: "0", label: "مستقيمة تماماً (Straight)" },
                          { value: "5", label: "اتساع خفيف (5 درجات)" },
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

                  {garmentType === "abaya-kaftan" && (
                    <Select
                      label="نوع القفلة الأمامية للعباية"
                      value={isAbayaOpenFront ? "open" : "closed"}
                      onChange={(e) => setIsAbayaOpenFront(e.target.value === "open")}
                      options={[
                        { value: "closed", label: "عباية مسكرة بالكامل (على مثني)" },
                        { value: "open", label: "عباية مفتوحة مع أزرار/طق طق وسجاف" },
                      ]}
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

                  <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 leading-relaxed">
                    💡 <strong>نصيحة للخياطة:</strong> يتم حساب خطوط النسيج (Grainline) ومواضع البنس تلقائياً لضمان استقامة القماش وعدم التواء الخياطات الجانبية.
                  </div>
                </div>
              )}

              {/* TAB 3: Tiling Map Preview */}
              {activeSidebarTab === "tiling" && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="p-3 bg-stone-100 rounded-2xl text-center space-y-1">
                    <span className="text-xs text-stone-500 font-medium">مخطط تقسيم الورق:</span>
                    <p className="font-bold text-teal-900 text-sm">
                      {grid.columns} أعمدة × {grid.rows} صفوف ({grid.totalPages} صفحات A4)
                    </p>
                  </div>

                  {/* Visual Grid Map */}
                  <div
                    className="grid gap-1.5 p-3 bg-stone-200/70 rounded-2xl border border-stone-300"
                    style={{
                      gridTemplateColumns: `repeat(${grid.columns}, minmax(0, 1fr))`,
                    }}
                  >
                    {Array.from({ length: grid.totalPages }).map((_, idx) => {
                      const r = Math.floor(idx / grid.columns);
                      const c = idx % grid.columns;
                      const rowLetter = ["A", "B", "C", "D", "E", "F", "G", "H"][r] || `R${r + 1}`;
                      const tileId = `${rowLetter}${c + 1}`;

                      return (
                        <div
                          key={idx}
                          className="aspect-[1/1.4] bg-white border border-stone-300 rounded-lg p-1 flex flex-col items-center justify-center text-[10px] font-bold text-stone-700 shadow-sm"
                        >
                          <span className="font-mono text-teal-800">{tileId}</span>
                          <span className="text-[8px] text-stone-400 font-normal">ص {idx + 1}</span>
                        </div>
                      );
                    })}
                  </div>

                  <Button
                    variant="amber"
                    size="md"
                    className="w-full"
                    onClick={() => setIsPrintModalOpen(true)}
                    leftIcon={<Printer className="w-4 h-4" />}
                  >
                    فتح نافذة الطباعة والتحميل
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Print Settings Modal */}
      <PrintSettingsModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        draft={currentDraft}
      />
    </div>
  );
}
