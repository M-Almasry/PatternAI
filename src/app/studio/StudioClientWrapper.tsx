"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import type { ClientWithMeasurements } from "@/features/clients/types";
import {
  generateBasicSkirtPattern,
  generateBodiceBlockPattern,
  generateFlareDressPattern,
  generateBasicSleevePattern,
  generateBasicTrouserPattern,
  generateAbayaKaftanPattern,
  generateFittedDressPattern,
  generateMermaidDressPattern,
  generateEmpireDressPattern,
  generateCircleSkirtPattern,
  generateJacketBlockPattern,
  generateRaglanSleevePattern,
  PatternCanvas,
  LayerToggleBar,
  PrintSettingsModal,
  StudioMilestonesModal,
  calculatePiecesTilingGrid,
  GarmentSelector,
  STANDARD_SIZES,
  MeasurementStepper,
  MeasurementVisualGuide,
  PieceInspector,
  useStudioHistory,
  type PatternDraft,
  type SvgLayerVisibility,
  type GarmentType,
  type MeasurementFieldKey,
  type PaperSize,
  type NecklineVariant,
  type SleeveVariant,
  type PatternAnnotation,
  type CircleSkirtType,
  type StudioSnapshot,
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
  StickyNote,
  X,
  Bot,
  Bookmark,
  CheckCircle2,
  CheckSquare,
  Square,
  Shirt,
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
  const searchParams = useSearchParams();
  const fromAi = searchParams?.get("from") === "ai";

  const [selectedPaperSize, setSelectedPaperSize] = useState<PaperSize>("A4");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeSidebarTab, setActiveSidebarTab] = useState<
    "measurements" | "adjustments" | "pieces" | "tiling" | "sewingGuide"
  >("measurements");
  const [activeField, setActiveField] = useState<MeasurementFieldKey>(null);
  const [isSavingDesign, setIsSavingDesign] = useState(false);
  const [isMilestonesModalOpen, setIsMilestonesModalOpen] = useState(false);

  // Active client measurements or fallback custom values
  const defaultClientId = initialClientId || (clients[0]?.id ?? "");
  const defaultClient = clients.find((c) => c.id === defaultClientId);
  const defaultLatestM = defaultClient?.measurements[0];

  // --- Central History & Autosave Engine ---
  const {
    state,
    recordStep,
    undo,
    redo,
    canUndo,
    canRedo,
    undoCount,
    redoCount,
    isHydrated,
    lastSavedTime,
    milestones,
    saveMilestone,
    restoreMilestone,
    deleteMilestone,
  } = useStudioHistory({
    garmentType: (initialGarment as GarmentType) || "a-line-dress",
    selectedClientId: defaultClientId,
    waist: defaultLatestM?.waist ?? 72,
    hips: defaultLatestM?.hips ?? 98,
    bust: defaultLatestM?.bust ?? 92,
    shoulder: defaultLatestM?.shoulderWidth ?? 40,
    backLength: defaultLatestM?.backLength ?? 41,
    skirtLength: defaultLatestM?.skirtLength ?? 65,
    dressLength: defaultLatestM?.dressLength ?? 110,
    sleeveLength: defaultLatestM?.sleeveLength ?? 58,
    armCircumference: defaultLatestM?.armCircumference ?? 30,
    wristCircumference: defaultLatestM?.wristCircumference ?? 22,
    trouserLength: 102,
    crotchDepth: 26.5,
    trouserHemWidth: 24,
    abayaLength: 145,
    abayaFlareWidth: 95,
    isAbayaOpenFront: false,
    flareAngle: 5,
    underBust: 78,
    circleType: "half",
    necklineVariant: "round",
    sleeveVariant: "straight",
    seamAllowanceMm: 15,
    annotations: [],
  });

  // Direct reactive getters from History State
  const {
    garmentType,
    selectedClientId,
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
    underBust,
    circleType,
    necklineVariant,
    sleeveVariant,
    seamAllowanceMm,
    annotations,
  } = state;

  const currentClient = clients.find((c) => c.id === selectedClientId);
  const latestM = currentClient?.measurements[0];

  // Specific local dimensions for special designs
  const [empireHeight, setEmpireHeight] = useState<number>(34);
  const [kneeDepth, setKneeDepth] = useState<number>(58);
  const [mermaidFlareWidth, setMermaidFlareWidth] = useState<number>(90);
  const [trainLength, setTrainLength] = useState<number>(20);
  const [jacketLength, setJacketLength] = useState<number>(70);
  const [lapelWidth, setLapelWidth] = useState<number>(8);

  // Completed sewing checklist steps tracking
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  const toggleStep = (stepKey: string) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepKey]: !prev[stepKey],
    }));
  };

  // --- Granular Reactive Setters that Push to History ---
  const setSelectedClientId = (id: string) => recordStep({ selectedClientId: id });
  const setGarmentType = (g: GarmentType) => recordStep({ garmentType: g });
  const setWaist = (v: number) => recordStep({ waist: v });
  const setHips = (v: number) => recordStep({ hips: v });
  const setBust = (v: number) => recordStep({ bust: v });
  const setShoulder = (v: number) => recordStep({ shoulder: v });
  const setBackLength = (v: number) => recordStep({ backLength: v });
  const setSkirtLength = (v: number) => recordStep({ skirtLength: v });
  const setDressLength = (v: number) => recordStep({ dressLength: v });
  const setSleeveLength = (v: number) => recordStep({ sleeveLength: v });
  const setArmCircumference = (v: number) => recordStep({ armCircumference: v });
  const setWristCircumference = (v: number) => recordStep({ wristCircumference: v });
  const setTrouserLength = (v: number) => recordStep({ trouserLength: v });
  const setCrotchDepth = (v: number) => recordStep({ crotchDepth: v });
  const setTrouserHemWidth = (v: number) => recordStep({ trouserHemWidth: v });
  const setAbayaLength = (v: number) => recordStep({ abayaLength: v });
  const setAbayaFlareWidth = (v: number) => recordStep({ abayaFlareWidth: v });
  const setIsAbayaOpenFront = (v: boolean) => recordStep({ isAbayaOpenFront: v });
  const setFlareAngle = (v: number) => recordStep({ flareAngle: v });
  const setUnderBust = (v: number) => recordStep({ underBust: v });
  const setCircleType = (v: CircleSkirtType) => recordStep({ circleType: v });
  const setNecklineVariant = (v: NecklineVariant) => recordStep({ necklineVariant: v });
  const setSleeveVariant = (v: SleeveVariant) => recordStep({ sleeveVariant: v });
  const setSeamAllowanceMm = (v: number) => recordStep({ seamAllowanceMm: v });
  const setAnnotations = (anns: PatternAnnotation[] | ((prev: PatternAnnotation[]) => PatternAnnotation[])) => {
    const nextAnns = typeof anns === "function" ? anns(state.annotations) : anns;
    recordStep({ annotations: nextAnns });
  };

  // --- Tiling Map Piece Filter ---
  const [tilingPieceFilter, setTilingPieceFilter] = useState<string>("all");

  // --- AI Handoff Banner State ---
  const [aiImportInfo, setAiImportInfo] = useState<{
    tailorNotes?: string;
    neckline?: string;
    sleeve?: string;
    silhouette?: string;
    confidence?: number;
    previewUrl?: string;
  } | null>(null);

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
    annotations: true,
  });

  // Modal control
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [focusedPrintPieceId, setFocusedPrintPieceId] = useState<string | undefined>(undefined);
  const { info, success, error } = useToast();

  // Undo / Redo Callbacks
  const handleUndo = useCallback(() => {
    const res = undo();
    if (res) {
      info("↺ تراجع عن آخر تعديل");
    }
  }, [undo, info]);

  const handleRedo = useCallback(() => {
    const res = redo();
    if (res) {
      info("↻ تم إعادة التقدم");
    }
  }, [redo, info]);

  // Global Keyboard Shortcuts (Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z") && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === "y" || e.key === "Y" || (e.shiftKey && (e.key === "z" || e.key === "Z")))
      ) {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo, handleRedo]);

  // 1. Process AI Import payload from SessionStorage when arriving from /vision
  useEffect(() => {
    if (fromAi && typeof window !== "undefined") {
      try {
        const raw = sessionStorage.getItem("patternai_ai_features");
        const preview = sessionStorage.getItem("patternai_ai_preview");
        if (raw) {
          const feat = JSON.parse(raw);
          setAiImportInfo({
            tailorNotes: feat.tailorNotesAr,
            neckline: feat.neckline,
            sleeve: feat.sleeveLength,
            silhouette: feat.silhouette,
            confidence: feat.confidence?.silhouette ? Math.round(feat.confidence.silhouette * 100) : 92,
            previewUrl: preview || undefined,
          });

          const updates: Partial<StudioSnapshot> = {};
          if (feat.neckline) updates.necklineVariant = feat.neckline as NecklineVariant;
          if (feat.sleeveLength) {
            if (feat.sleeveLength === "bishop") updates.sleeveVariant = "bishop";
            else if (feat.sleeveLength === "flutter") updates.sleeveVariant = "flutter";
            else if (feat.sleeveLength === "cap") updates.sleeveVariant = "cap";
            else updates.sleeveVariant = "straight";
          }

          recordStep(updates);
          info("تم تطبيق تفاصيل الذكاء الاصطناعي على استوديو البترونات ✨");
          sessionStorage.removeItem("patternai_ai_features");
        }
      } catch (e) {
        console.warn("Could not parse AI handoff payload", e);
      }
    }
  }, [fromAi, recordStep, info]);

  // 2. Sync state when selected client changes
  useEffect(() => {
    if (latestM) {
      recordStep({
        waist: latestM.waist,
        hips: latestM.hips,
        bust: latestM.bust,
        shoulder: latestM.shoulderWidth,
        backLength: latestM.backLength || 41,
        skirtLength: latestM.skirtLength || 65,
        dressLength: latestM.dressLength || 110,
        sleeveLength: latestM.sleeveLength || 58,
        armCircumference: latestM.armCircumference || 30,
        wristCircumference: latestM.wristCircumference || 22,
      });
      info(`تم تحميل قياسات ${currentClient?.name} إلى الاستوديو`);
    }
  }, [selectedClientId]);

  // Formatted last saved clock
  const lastSavedFormatted = useMemo(() => {
    return lastSavedTime.toLocaleTimeString("ar-SA", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }, [lastSavedTime]);

  // Apply ready-made standard size
  const handleApplyStandardSize = (sizeCode: string) => {
    const sz = STANDARD_SIZES.find((s) => s.code === sizeCode);
    if (!sz) return;

    recordStep({
      bust: sz.bust,
      waist: sz.waist,
      hips: sz.hips,
      shoulder: sz.shoulder,
      backLength: sz.backLength,
    });

    info(`تم تطبيق القياسات القياسية للمقاس ${sz.name}`);
  };

  // Reset to initial client or default
  const handleResetMeasurements = () => {
    if (latestM) {
      recordStep({
        waist: latestM.waist,
        hips: latestM.hips,
        bust: latestM.bust,
        shoulder: latestM.shoulderWidth,
        backLength: latestM.backLength || 41,
        skirtLength: latestM.skirtLength || 65,
        dressLength: latestM.dressLength || 110,
        sleeveLength: latestM.sleeveLength || 58,
        armCircumference: latestM.armCircumference || 30,
        wristCircumference: latestM.wristCircumference || 22,
      });
    } else {
      recordStep({
        bust: 92,
        waist: 72,
        hips: 98,
        shoulder: 40,
        backLength: 41,
        skirtLength: 65,
        dressLength: 110,
        sleeveLength: 58,
        armCircumference: 30,
        wristCircumference: 22,
      });
    }
    info("تمت استعادة القياسات الأولية");
  };

  // Generate Pattern Draft reactively across all 11 categories
  const currentDraft: PatternDraft = useMemo(() => {
    let baseDraft: PatternDraft;

    if (garmentType === "basic-skirt") {
      baseDraft = generateBasicSkirtPattern({
        waistCm: waist,
        hipsCm: hips,
        skirtLengthCm: skirtLength,
        flareAngleDeg: flareAngle,
        seamAllowanceMm,
      });
    } else if (garmentType === "circle-skirt") {
      baseDraft = generateCircleSkirtPattern({
        waistCm: waist,
        skirtLengthCm: skirtLength,
        circleType,
        seamAllowanceMm,
      });
    } else if (garmentType === "bodice-block") {
      baseDraft = generateBodiceBlockPattern({
        bustCm: bust,
        waistCm: waist,
        shoulderWidthCm: shoulder,
        backLengthCm: backLength,
        necklineVariant,
        seamAllowanceMm,
      });
    } else if (garmentType === "basic-sleeve") {
      if (sleeveVariant === "raglan") {
        baseDraft = generateRaglanSleevePattern({
          bustCm: bust,
          sleeveLengthCm: sleeveLength,
          armCircumferenceCm: armCircumference,
          wristCircumferenceCm: wristCircumference,
          seamAllowanceMm,
        });
      } else {
        baseDraft = generateBasicSleevePattern({
          armCircumferenceCm: armCircumference,
          sleeveLengthCm: sleeveLength,
          wristCircumferenceCm: wristCircumference,
          sleeveVariant: sleeveVariant,
          seamAllowanceMm,
        });
      }
    } else if (garmentType === "womens-trouser") {
      baseDraft = generateBasicTrouserPattern({
        waistCm: waist,
        hipsCm: hips,
        trouserLengthCm: trouserLength,
        crotchDepthCm: crotchDepth,
        hemWidthCm: trouserHemWidth,
        seamAllowanceMm,
      });
    } else if (garmentType === "abaya-kaftan") {
      baseDraft = generateAbayaKaftanPattern({
        bustCm: bust,
        totalLengthCm: abayaLength,
        sleeveLengthCm: sleeveLength + 12,
        flareWidthCm: abayaFlareWidth,
        isOpenFront: isAbayaOpenFront,
        seamAllowanceMm,
      });
    } else if (garmentType === "fitted-dress") {
      baseDraft = generateFittedDressPattern({
        bustCm: bust,
        waistCm: waist,
        hipsCm: hips,
        shoulderWidthCm: shoulder,
        backLengthCm: backLength,
        dressLengthCm: dressLength,
        necklineVariant,
        seamAllowanceMm,
      });
    } else if (garmentType === "mermaid-dress") {
      baseDraft = generateMermaidDressPattern({
        bustCm: bust,
        waistCm: waist,
        hipsCm: hips,
        shoulderWidthCm: shoulder,
        backLengthCm: backLength,
        dressLengthCm: dressLength,
        kneeDepthCm: kneeDepth,
        flareWidthCm: mermaidFlareWidth,
        trainLengthCm: trainLength,
        necklineVariant,
        seamAllowanceMm,
      });
    } else if (garmentType === "empire-dress") {
      baseDraft = generateEmpireDressPattern({
        bustCm: bust,
        underBustCm: underBust,
        waistCm: waist,
        hipsCm: hips,
        shoulderWidthCm: shoulder,
        empireHeightCm: empireHeight,
        dressLengthCm: dressLength,
        necklineVariant,
        seamAllowanceMm,
      });
    } else if (garmentType === "jacket-block") {
      baseDraft = generateJacketBlockPattern({
        bustCm: bust,
        waistCm: waist,
        hipsCm: hips,
        shoulderWidthCm: shoulder,
        backLengthCm: backLength,
        jacketLengthCm: jacketLength,
        lapelWidthCm: lapelWidth,
        seamAllowanceMm,
      });
    } else {
      // Default: A-Line Dress
      baseDraft = generateFlareDressPattern({
        bustCm: bust,
        waistCm: waist,
        hipsCm: hips,
        shoulderWidthCm: shoulder,
        backLengthCm: backLength,
        dressLengthCm: dressLength,
        necklineVariant,
        seamAllowanceMm,
      });
    }

    return {
      ...baseDraft,
      annotations,
    };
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
    underBust,
    circleType,
    necklineVariant,
    sleeveVariant,
    empireHeight,
    kneeDepth,
    mermaidFlareWidth,
    trainLength,
    jacketLength,
    lapelWidth,
    seamAllowanceMm,
    annotations,
  ]);

  // Dynamic Tiling Grid calculation
  const grid = useMemo(() => {
    return calculatePiecesTilingGrid(
      currentDraft,
      tilingPieceFilter === "all" ? undefined : [tilingPieceFilter],
      selectedPaperSize,
      15 // margin mm
    );
  }, [currentDraft, selectedPaperSize, tilingPieceFilter]);

  // Client select options
  const clientSelectOptions = useMemo(() => {
    return clients.map((c) => ({
      value: c.id,
      label: `${c.name} ${c.phone ? `(${c.phone})` : ""}`,
    }));
  }, [clients]);

  // Tailoring Assembly Step Checklist
  const sewingSteps = useMemo(() => {
    switch (garmentType) {
      case "a-line-dress":
      case "fitted-dress":
        return [
          { key: "s1", title: "خياطة بنس الصدر والخصر للأمام والخلف وكيّها نحو خط المنتصف." },
          { key: "s2", title: "تثبيت وخياطة خطوط الأكتاف للأمام والخلف مع شريط تدعيم مرن." },
          { key: "s3", title: "تشطيب فتحة الياقة (سجاف داخلي أو بييه نظيف)." },
          { key: "s4", title: "تركيب الأكمام وتثبيتها في فتحة الإبط (Armhole)." },
          { key: "s5", title: "خياطة خطوط الجوانب من نهاية الكم نزولاً حتى الحاشية السفلية." },
          { key: "s6", title: "تركيب السحاب المخفي في خط منتصف الظهر أو الجنب." },
          { key: "s7", title: "ضبط وتثبيت كفّة الذيل السفلية بالكي والتطريز." },
        ];
      case "mermaid-dress":
        return [
          { key: "m1", title: "خياطة بنس الصدر وتجسيم الكورساج العلوي." },
          { key: "m2", title: "تجميع قطع كلوش الذيل مع خط الركبة المحدد." },
          { key: "m3", title: "تثبيت خطوط الأكتاف وسجاف الرقبة." },
          { key: "m4", title: "خياطة خطوط الجوانب المخصرة مع مراعاة امتداد ذيل الفستان." },
          { key: "m5", title: "تركيب السحاب المخفي وكفّة حافة ذيل حورية البحر." },
        ];
      case "empire-dress":
        return [
          { key: "e1", title: "خياطة بنس وقصة الصدرية العلوية (الكورساج الإمبير)." },
          { key: "e2", title: "كشكشة أو خياطة كسرات الجزء السفلي وتوصيله بخط أسفل الصدر." },
          { key: "e3", title: "تجميع الأكتاف وسجاف الياقة." },
          { key: "e4", title: "خياطة الجوانب وتركيب السحاب والكفّة السفلية." },
        ];
      case "basic-skirt":
      case "circle-skirt":
        return [
          { key: "sk1", title: "خياطة بنس الخصر للأمام والخلف وكيّها باتجاه المنتصف." },
          { key: "sk2", title: "خياطة السحاب المخفي في منتصف الظهر أو الجنب." },
          { key: "sk3", title: "خياطة خطوط الجوانب باتزان تام." },
          { key: "sk4", title: "تركيب كمر الخصر المقوى بالفازلين أو السجاف الداخلي." },
          { key: "sk5", title: "تعليق التنورة 24 ساعة لضبط استقامة النسيج قبل كفّة الذيل." },
          { key: "sk6", title: "ثني وكفّة الحاشية السفلية." },
        ];
      case "abaya-kaftan":
        return [
          { key: "ab1", title: "تشطيب شريط فتحة الرقبة والأمام (سجاف أو أزرار/طقطق)." },
          { key: "ab2", title: "خياطة خطوط الأكتاف الممتدة للكم (قصة الكفتان الفضفاضة)." },
          { key: "ab3", title: "خياطة جوانب العباية من الإبط حتى كلوش الحاشية السفلية." },
          { key: "ab4", title: "كفّة أساور الأكمام وذيل العباية." },
        ];
      case "womens-trouser":
        return [
          { key: "tr1", title: "خياطة بنس الخصر للأمام والخلف." },
          { key: "tr2", title: "تركيب وخياطة سحاب البنطلون (الفلاي / السيرجون)." },
          { key: "tr3", title: "خياطة خط الحِجر الأمامي والخلفي (خط السرج)." },
          { key: "tr4", title: "خياطة خطوط الجوانب والخطوط الداخلية للساقين." },
          { key: "tr5", title: "تركيب كمر البنطلون وحلقات الحزام." },
          { key: "tr6", title: "ثني وكفّة فتحة القدم السفلية." },
        ];
      case "jacket-block":
        return [
          { key: "jk1", title: "لصق الحشوة والفازلين المقوي على قطع الصدر والياقة." },
          { key: "jk2", title: "خياطة بنس الصدر وتجهيز الجيوب الفيلتو / اللطش." },
          { key: "jk3", title: "خياطة الأكتاف والظهر." },
          { key: "jk4", title: "تركيب طية الياقة والكول شال." },
          { key: "jk5", title: "تركيب الأكمام وسفنجات الأكتاف لتثبيت القوام." },
          { key: "jk6", title: "تثبيت البطانة الداخلية وعمل فتحات الأزرار والكي النهائي." },
        ];
      default:
        return [
          { key: "gen1", title: "خياطة بنس الكورساج وكيّها بعناية." },
          { key: "gen2", title: "تثبيت خطوط الأكتاف والجوانب." },
          { key: "gen3", title: "تركيب الأكمام وسجاف الرقبة." },
          { key: "gen4", title: "ثني الحواشي وتشطيب القطعة." },
        ];
    }
  }, [garmentType]);

  // Annotation Handlers
  const handleAddAnnotation = (ann: PatternAnnotation) => {
    setAnnotations((prev) => [...prev, ann]);
    success("تمت إضافة الملاحظة على البترون");
  };

  const handleUpdateAnnotation = (updated: PatternAnnotation) => {
    setAnnotations((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  };

  const handleDeleteAnnotation = (id: string) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
    info("تم حذف الملاحظة");
  };

  // Open Print Modal helper
  const handleOpenPrintModal = (pieceId?: string) => {
    setFocusedPrintPieceId(pieceId);
    setIsPrintModalOpen(true);
  };

  // Save to DB Action
  const handleSaveDesignToDb = async () => {
    if (!selectedClientId) {
      error("يرجى اختيار عميل أولاً لحفظ البترون في سجله");
      return;
    }

    try {
      setIsSavingDesign(true);
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: selectedClientId,
          garmentType,
          title: currentDraft.title,
          measurements: {
            bust,
            waist,
            hips,
            shoulder,
            backLength,
            skirtLength,
            dressLength,
            sleeveLength,
            armCircumference,
            wristCircumference,
          },
          options: {
            necklineVariant,
            sleeveVariant,
            flareAngle,
            circleType,
            seamAllowanceMm,
          },
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || "فشل حفظ البترون");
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
    <div className="space-y-4 text-right select-none">
      {/* ================= AI IMPORT BANNER (When arriving from AI Vision) ================= */}
      {aiImportInfo && (
        <div className="p-4 rounded-3xl bg-gradient-to-r from-teal-900 via-teal-800 to-stone-900 text-white shadow-lg border border-teal-600/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-stone-950 flex items-center justify-center font-bold shrink-0 shadow-md">
              <Bot className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-black text-white">
                  تم استيراد تحليل الذكاء الاصطناعي بنجاح
                </h4>
                <span className="text-[10px] font-mono bg-teal-700/80 px-2 py-0.5 rounded-full text-teal-200 border border-teal-500/50">
                  ثقة {aiImportInfo.confidence}%
                </span>
              </div>
              <p className="text-xs text-stone-200 leading-relaxed max-w-2xl">
                {aiImportInfo.tailorNotes || "تم ضبط قصة الفستان والياقة والأكمام تلقائياً بناءً على تحليل صورة الموديل."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={() => setAiImportInfo(null)}
              className="p-2 text-stone-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
              title="إغلاق التنبيه"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= ATELIER TOP MASTER BAR ================= */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-stone-200 shadow-sm space-y-4">
        {/* Row 1: Studio Header, History Controls, Client Selector & Master Actions */}
        <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
          {/* Studio Branding & Live Metrics */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-800 text-white flex items-center justify-center font-bold shadow-md shrink-0">
              <Scissors className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-stone-900 leading-tight font-sans">
                  استوديو البترونات الهندسي
                </h2>
                <span className="bg-teal-100 text-teal-900 text-[11px] font-mono font-bold px-2 py-0.5 rounded-md">
                  CAD Pro
                </span>
              </div>
              <p className="text-xs text-stone-500 font-sans">
                {currentDraft.title} • {currentDraft.pieces.length} أجزاء تفصيل • مقياس 100% حقيقي
              </p>
            </div>
          </div>

          {/* Autosave & Version Milestones Cluster */}
          <div className="flex flex-wrap items-center gap-1.5 bg-stone-50 p-1.5 rounded-2xl border border-stone-200 shadow-xs">
            {/* Version Milestones Button */}
            <button
              type="button"
              onClick={() => setIsMilestonesModalOpen(true)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-teal-900 bg-white hover:bg-teal-50 border border-stone-200 hover:border-teal-300 shadow-xs transition-all flex items-center gap-1.5 min-h-[38px] cursor-pointer"
              title="سجل النسخ والمسودات المحفوظة"
            >
              <Bookmark className="w-3.5 h-3.5 text-teal-700" />
              <span>النسخ ({milestones.length})</span>
            </button>

            <div className="w-[1px] h-4 bg-stone-300 mx-0.5" />

            {/* Live Auto-save Indicator */}
            <div className="flex items-center gap-1.5 px-2 text-[11px] font-bold text-stone-600">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span suppressHydrationWarning>
                محفوظ تلقائياً {isHydrated ? lastSavedFormatted : ""}
              </span>
            </div>
          </div>

          {/* Client Quick Picker & CTAs */}
          <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto justify-end">
            <div className="min-w-[200px] flex-1 xl:flex-initial">
              <Select
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                options={clientSelectOptions}
              />
            </div>

            <Button
              variant="amber"
              size="md"
              onClick={() => handleOpenPrintModal()}
              leftIcon={<Printer className="w-4 h-4" />}
            >
              طباعة وتصدير ({grid.totalPages} ص)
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

        {/* Row 2: Visual Garment Type Selector with 11 Categorized Models */}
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-50 shadow-xs transition-all min-h-[44px] cursor-pointer"
            >
              {isSidebarOpen ? <ChevronRight className="w-4 h-4 text-teal-700" /> : <ChevronLeft className="w-4 h-4 text-teal-700" />}
              <span>{isSidebarOpen ? "إخفاء لوحة الأدوات الجانبية" : "إظهار لوحة الأدوات والقياسات"}</span>
            </button>

            <LayerToggleBar visibility={layers} onChange={setLayers} />
          </div>

          {/* Interactive Pro CAD Canvas with Direct Undo/Redo in Floating HUD */}
          <PatternCanvas
            draft={currentDraft}
            visibility={layers}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
            onAddAnnotation={handleAddAnnotation}
            onUpdateAnnotation={handleUpdateAnnotation}
            onDeleteAnnotation={handleDeleteAnnotation}
            onUndo={handleUndo}
            onRedo={handleRedo}
            canUndo={canUndo}
            canRedo={canRedo}
            undoCount={undoCount}
            redoCount={redoCount}
          />
        </div>

        {/* ================= RIGHT DOCK (4 cols): Pro Tools, Measurements & Inspector ================= */}
        {isSidebarOpen && (
          <div className="lg:col-span-4 bg-white rounded-3xl border-2 border-stone-200 shadow-sm overflow-hidden sticky top-24 space-y-4">
            {/* Dock Tab Selector */}
            <div className="grid grid-cols-5 bg-stone-100 p-1.5 border-b border-stone-200 text-center text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveSidebarTab("measurements")}
                className={cn(
                  "py-2 px-1 rounded-xl transition-all min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer",
                  activeSidebarTab === "measurements"
                    ? "bg-white text-teal-950 shadow-xs font-black"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                <User className="w-3.5 h-3.5" />
                <span className="text-[10px]">القياسات</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSidebarTab("adjustments")}
                className={cn(
                  "py-2 px-1 rounded-xl transition-all min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer",
                  activeSidebarTab === "adjustments"
                    ? "bg-white text-teal-950 shadow-xs font-black"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="text-[10px]">القصة</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSidebarTab("pieces")}
                className={cn(
                  "py-2 px-1 rounded-xl transition-all min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer",
                  activeSidebarTab === "pieces"
                    ? "bg-white text-teal-950 shadow-xs font-black"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="text-[10px]">القطع ({currentDraft.pieces.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSidebarTab("tiling")}
                className={cn(
                  "py-2 px-1 rounded-xl transition-all min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer",
                  activeSidebarTab === "tiling"
                    ? "bg-white text-teal-950 shadow-xs font-black"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                <Grid className="w-3.5 h-3.5" />
                <span className="text-[10px]">طباعة ({grid.totalPages})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSidebarTab("sewingGuide")}
                className={cn(
                  "py-2 px-1 rounded-xl transition-all min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer",
                  activeSidebarTab === "sewingGuide"
                    ? "bg-white text-teal-950 shadow-xs font-black"
                    : "text-stone-600 hover:text-stone-900"
                )}
              >
                <Shirt className="w-3.5 h-3.5" />
                <span className="text-[10px]">الخياطة ({sewingSteps.length})</span>
              </button>
            </div>

            {/* TAB CONTENT AREA */}
            {activeSidebarTab === "measurements" ? (
              /* ================= TAB 1: Measurements & Mannequin ================= */
              <div className="flex flex-col h-[calc(100vh-230px)] min-h-[560px] p-4 gap-3">
                {/* 1. FIXED PINNED MANNEQUIN */}
                <div className="shrink-0">
                  <MeasurementVisualGuide
                    garmentType={garmentType}
                    activeField={activeField}
                  />
                </div>

                {/* 2. SECTION HEADER */}
                <div className="flex items-center justify-between px-1 pt-1 border-t border-stone-100 shrink-0">
                  <span className="text-xs font-bold text-stone-800">
                    تعديل السنتيمترات المباشر:
                  </span>
                  <button
                    type="button"
                    onClick={handleResetMeasurements}
                    className="text-[11px] font-bold text-stone-500 hover:text-teal-700 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>استعادة الأولية</span>
                  </button>
                </div>

                {/* 3. SCROLLABLE MEASUREMENT INPUTS */}
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 pl-1">
                  {/* Bust & Torso */}
                  {(garmentType === "bodice-block" ||
                    garmentType === "a-line-dress" ||
                    garmentType === "fitted-dress" ||
                    garmentType === "mermaid-dress" ||
                    garmentType === "empire-dress" ||
                    garmentType === "jacket-block" ||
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

                  {/* Empire specific underbust */}
                  {garmentType === "empire-dress" && (
                    <>
                      <MeasurementStepper
                        label="محيط تحت الصدر (Underbust)"
                        value={underBust}
                        onChange={setUnderBust}
                        onFocus={() => setActiveField("underBust")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "underBust"}
                        helperText="خط قاعدة الصدر لقصة الإمبير"
                      />
                      <MeasurementStepper
                        label="ارتفاع الصدرية (Empire Height)"
                        value={empireHeight}
                        onChange={setEmpireHeight}
                        onFocus={() => setActiveField(null)}
                        onBlur={() => setActiveField(null)}
                        helperText="من الكتف حتى خط تحت الصدر"
                      />
                    </>
                  )}

                  {/* Waist & Hips */}
                  {(garmentType === "basic-skirt" ||
                    garmentType === "circle-skirt" ||
                    garmentType === "bodice-block" ||
                    garmentType === "a-line-dress" ||
                    garmentType === "fitted-dress" ||
                    garmentType === "mermaid-dress" ||
                    garmentType === "empire-dress" ||
                    garmentType === "jacket-block" ||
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
                    garmentType === "fitted-dress" ||
                    garmentType === "mermaid-dress" ||
                    garmentType === "empire-dress" ||
                    garmentType === "jacket-block" ||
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
                  {(garmentType === "a-line-dress" ||
                    garmentType === "fitted-dress" ||
                    garmentType === "mermaid-dress" ||
                    garmentType === "empire-dress") && (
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

                  {/* Mermaid Specifics */}
                  {garmentType === "mermaid-dress" && (
                    <>
                      <MeasurementStepper
                        label="مستوى تضييق الركبة (Knee Depth)"
                        value={kneeDepth}
                        onChange={setKneeDepth}
                        onFocus={() => setActiveField("kneeDepth")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "kneeDepth"}
                        helperText="المسافة من الخصر للركبة"
                      />
                      <MeasurementStepper
                        label="اتساع كلوش الذيل (Flare)"
                        value={mermaidFlareWidth}
                        onChange={setMermaidFlareWidth}
                        onFocus={() => setActiveField("flareWidth")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "flareWidth"}
                        helperText="عرض كلوش الحاشية"
                      />
                      <MeasurementStepper
                        label="طول الذيل الخلفي (Train)"
                        value={trainLength}
                        onChange={setTrainLength}
                        onFocus={() => setActiveField(null)}
                        onBlur={() => setActiveField(null)}
                        helperText="امتداد الذيل الإضافي"
                      />
                    </>
                  )}

                  {/* Skirt Length */}
                  {(garmentType === "basic-skirt" || garmentType === "circle-skirt") && (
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

                  {/* Jacket Length & Lapel */}
                  {garmentType === "jacket-block" && (
                    <>
                      <MeasurementStepper
                        label="طول الجاكيت الكلي"
                        value={jacketLength}
                        onChange={setJacketLength}
                        onFocus={() => setActiveField("jacketLength")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "jacketLength"}
                      />
                      <MeasurementStepper
                        label="عرض طية الياقة (Lapel)"
                        value={lapelWidth}
                        onChange={setLapelWidth}
                        onFocus={() => setActiveField("lapelWidth")}
                        onBlur={() => setActiveField(null)}
                        highlighted={activeField === "lapelWidth"}
                      />
                    </>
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
                {/* ================= TAB 2: Fit & Styling Adjustments ================= */}
                {activeSidebarTab === "adjustments" && (
                  <div className="space-y-4 animate-in fade-in">
                    {/* Neckline Variant Selector */}
                    {(garmentType === "bodice-block" ||
                      garmentType === "a-line-dress" ||
                      garmentType === "fitted-dress" ||
                      garmentType === "mermaid-dress" ||
                      garmentType === "empire-dress") && (
                      <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-2.5">
                        <label className="text-xs font-bold text-stone-900 block">
                          شكل وهندسة الياقة (Neckline Style):
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: "round", label: "مستديرة" },
                            { id: "v_neck", label: "سبعة (V)" },
                            { id: "square", label: "مربعة" },
                            { id: "sweetheart", label: "قلب" },
                            { id: "boat", label: "قارب" },
                            { id: "scoop", label: "عميقة" },
                          ].map((neck) => (
                            <button
                              key={neck.id}
                              type="button"
                              onClick={() => setNecklineVariant(neck.id as NecklineVariant)}
                              className={cn(
                                "py-2 px-1 text-xs font-bold rounded-xl border transition-all select-none text-center cursor-pointer",
                                necklineVariant === neck.id
                                  ? "bg-teal-800 text-white border-teal-800 shadow-sm"
                                  : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                              )}
                            >
                              {neck.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Sleeve Variant Selector */}
                    {garmentType === "basic-sleeve" && (
                      <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-2.5">
                        <label className="text-xs font-bold text-stone-900 block">
                          نوع وقصة الكم (Sleeve Pattern Variant):
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            { id: "straight", label: "كم مستقيم كلاسيكي" },
                            { id: "bishop", label: "كم بيشوب منفوخ بأسورة" },
                            { id: "flutter", label: "كم كشكش مموج" },
                            { id: "cap", label: "كم كاب قصير جداً" },
                            { id: "raglan", label: "كم راغلان متصل بالرقبة" },
                          ].map((slv) => (
                            <button
                              key={slv.id}
                              type="button"
                              onClick={() => setSleeveVariant(slv.id as SleeveVariant)}
                              className={cn(
                                "py-2.5 px-2 text-xs font-bold rounded-xl border transition-all select-none text-center cursor-pointer",
                                sleeveVariant === slv.id
                                  ? "bg-teal-800 text-white border-teal-800 shadow-sm"
                                  : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                              )}
                            >
                              {slv.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Basic Skirt Cut Style Selector */}
                    {garmentType === "basic-skirt" && (
                      <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-2.5">
                        <label className="text-xs font-bold text-stone-900 block">
                          قصة واتساع التنورة (Silhouette Flare):
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { angle: 0, label: "مستقيمة (Pencil)" },
                            { angle: 5, label: "إيفازيه (A-Line)" },
                            { angle: 12, label: "كلوش واسع (Flared)" },
                          ].map((s) => (
                            <button
                              key={s.angle}
                              type="button"
                              onClick={() => setFlareAngle(s.angle)}
                              className={cn(
                                "py-2.5 px-1 text-xs font-bold rounded-xl border transition-all select-none text-center cursor-pointer",
                                flareAngle === s.angle
                                  ? "bg-teal-800 text-white border-teal-800 shadow-sm"
                                  : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                              )}
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Circle Skirt Type Selector */}
                    {garmentType === "circle-skirt" && (
                      <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-2.5">
                        <label className="text-xs font-bold text-stone-900 block">
                          درجة دوران كلوش التنورة الدائرية:
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: "quarter", label: "ربع كلوش (90°)" },
                            { id: "half", label: "نصف كلوش (180°)" },
                            { id: "full", label: "دائرة كاملة (360°)" },
                          ].map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setCircleType(c.id as CircleSkirtType)}
                              className={cn(
                                "py-2.5 px-1 text-xs font-bold rounded-xl border transition-all select-none text-center cursor-pointer",
                                circleType === c.id
                                  ? "bg-teal-800 text-white border-teal-800 shadow-sm"
                                  : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                              )}
                            >
                              {c.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Abaya Closure Type Selector */}
                    {garmentType === "abaya-kaftan" && (
                      <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-2.5">
                        <label className="text-xs font-bold text-stone-900 block">
                          إغلاق وتصميم العباية:
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setIsAbayaOpenFront(false)}
                            className={cn(
                              "py-2.5 px-2 text-xs font-bold rounded-xl border transition-all select-none text-center cursor-pointer",
                              !isAbayaOpenFront
                                ? "bg-teal-800 text-white border-teal-800 shadow-sm"
                                : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                            )}
                          >
                            عباية مسكرة بالكامل (على مثني)
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsAbayaOpenFront(true)}
                            className={cn(
                              "py-2.5 px-2 text-xs font-bold rounded-xl border transition-all select-none text-center cursor-pointer",
                              isAbayaOpenFront
                                ? "bg-teal-800 text-white border-teal-800 shadow-sm"
                                : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                            )}
                          >
                            عباية مفتوحة للأزرار / طقطق
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Seam Allowance Chip Selector */}
                    <div className="p-4 rounded-2xl bg-white border border-stone-200 space-y-2.5">
                      <label className="text-xs font-bold text-stone-900 block">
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
                              "py-2 px-1 text-xs font-bold rounded-xl border transition-all select-none cursor-pointer",
                              seamAllowanceMm === chip.value
                                ? "bg-teal-800 text-white border-teal-800 shadow-sm"
                                : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                            )}
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Professional Tailoring Tips */}
                    <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200 text-xs text-amber-950 leading-relaxed space-y-1.5">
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
                    <PieceInspector
                      draft={currentDraft}
                      onPrintPiece={(pieceId) => handleOpenPrintModal(pieceId)}
                    />
                  </div>
                )}

                {/* ================= TAB 4: Tiling Map Preview ================= */}
                {activeSidebarTab === "tiling" && (
                  <div className="space-y-4 animate-in fade-in">
                    {/* Piece Filter for Tiling Grid */}
                    <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border-2 border-stone-200 shadow-xs">
                      <label className="text-xs font-bold text-stone-900 block">
                        معاينة ترتيب صفحات القطعة:
                      </label>
                      <select
                        value={tilingPieceFilter}
                        onChange={(e) => setTilingPieceFilter(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-700 min-h-[42px] cursor-pointer"
                      >
                        <option value="all">📦 جميع القطع معاً ({currentDraft.pieces.length} أجزاء)</option>
                        {currentDraft.pieces.map((p, idx) => (
                          <option key={p.id} value={p.id}>
                            {idx + 1}. {p.name} ({Math.round(p.widthMm / 10)}×{Math.round(p.heightMm / 10)} سم)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5 p-3.5 bg-white rounded-2xl border-2 border-stone-200 shadow-xs">
                      <label className="text-xs font-bold text-stone-900 block">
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

                    <div className="p-3.5 bg-teal-900 text-white rounded-2xl text-center space-y-1 shadow-xs">
                      <span className="text-xs text-teal-200 font-bold">
                        {tilingPieceFilter === "all" ? "مخطط جميع القطع:" : "مخطط القطعة المحددة:"}
                      </span>
                      <p className="font-bold text-white text-base">
                        {grid.columns} أعمدة × {grid.rows} صفوف (
                        <span className="text-amber-300 font-black">{grid.totalPages}</span> صفحات {selectedPaperSize})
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
                            className="aspect-[1/1.4] bg-white border border-stone-300 rounded-lg p-1 flex flex-col items-center justify-center text-[10px] font-bold text-stone-700 shadow-xs hover:border-teal-600 transition-colors"
                          >
                            <span className="font-mono text-teal-900 font-black">{tileId}</span>
                            <span className="text-[8px] text-stone-400 font-normal">ص {idx + 1}</span>
                          </div>
                        );
                      })}
                    </div>

                    <Button
                      variant="amber"
                      size="lg"
                      className="w-full"
                      onClick={() => handleOpenPrintModal(tilingPieceFilter === "all" ? undefined : tilingPieceFilter)}
                      leftIcon={<Printer className="w-4 h-4" />}
                    >
                      {tilingPieceFilter === "all"
                        ? `طباعة جميع القطع (${grid.totalPages} ص)`
                        : `طباعة هذه القطعة (${grid.totalPages} ص)`}
                    </Button>
                  </div>
                )}

                {/* ================= TAB 5: Tailoring Assembly Guide ================= */}
                {activeSidebarTab === "sewingGuide" && (
                  <div className="space-y-4 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                        <Shirt className="w-4 h-4 text-teal-800" />
                        <span>ترتيب وخطوات خياطة الموديل ({sewingSteps.length})</span>
                      </h4>
                      <span className="text-[10px] text-stone-400 font-mono">
                        {Object.values(completedSteps).filter(Boolean).length} / {sewingSteps.length} تم إنجازها
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-stone-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-teal-700 h-full transition-all duration-300"
                        style={{
                          width: `${(Object.values(completedSteps).filter(Boolean).length / (sewingSteps.length || 1)) * 100}%`,
                        }}
                      />
                    </div>

                    {/* Step Checklist */}
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {sewingSteps.map((step, idx) => {
                        const isDone = !!completedSteps[step.key];
                        return (
                          <div
                            key={step.key}
                            onClick={() => toggleStep(step.key)}
                            className={cn(
                              "p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-2.5 select-none",
                              isDone
                                ? "bg-emerald-50/70 border-emerald-300 text-stone-500"
                                : "bg-white border-stone-200 hover:border-teal-300"
                            )}
                          >
                            <span className="mt-0.5 shrink-0">
                              {isDone ? (
                                <CheckSquare className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <Square className="w-4 h-4 text-stone-400" />
                              )}
                            </span>

                            <div className="space-y-0.5">
                              <span
                                className={cn(
                                  "text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-md",
                                  isDone ? "bg-emerald-100 text-emerald-800" : "bg-stone-100 text-stone-700"
                                )}
                              >
                                خطوة {idx + 1}
                              </span>
                              <p
                                className={cn(
                                  "text-xs font-bold leading-relaxed",
                                  isDone ? "line-through text-stone-400" : "text-stone-900"
                                )}
                              >
                                {step.title}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Annotations Mini Section */}
                    <div className="pt-3 border-t border-stone-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-800 flex items-center gap-1">
                          <StickyNote className="w-3.5 h-3.5 text-amber-500" />
                          <span>الملاحظات المثبتة ({annotations.length})</span>
                        </span>
                        <span className="text-[10px] text-stone-400">انقري زر "نص" في الكانفاس</span>
                      </div>

                      {annotations.length === 0 ? (
                        <p className="text-[11px] text-stone-400 bg-stone-50 p-2.5 rounded-xl text-center">
                          لا توجد ملاحظات مضافة على البترون بعد.
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-36 overflow-y-auto">
                          {annotations.map((ann) => (
                            <div
                              key={ann.id}
                              className="p-2 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between gap-2"
                            >
                              <p className="text-xs font-bold text-stone-800 truncate">{ann.text}</p>
                              <button
                                type="button"
                                onClick={() => handleDeleteAnnotation(ann.id)}
                                className="p-1 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                                title="حذف"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Print Settings Modal with Per-Piece Selection & Multi-format Export */}
      <PrintSettingsModal
        isOpen={isPrintModalOpen}
        onClose={() => {
          setIsPrintModalOpen(false);
          setFocusedPrintPieceId(undefined);
        }}
        draft={currentDraft}
        initialPaperSize={selectedPaperSize}
        initialSelectedPieceId={focusedPrintPieceId}
      />

      {/* Version Milestones & Draft Snapshots Modal */}
      <StudioMilestonesModal
        isOpen={isMilestonesModalOpen}
        onClose={() => setIsMilestonesModalOpen(false)}
        milestones={milestones}
        onSaveMilestone={saveMilestone}
        onRestoreMilestone={restoreMilestone}
        onDeleteMilestone={deleteMilestone}
      />
    </div>
  );
}
