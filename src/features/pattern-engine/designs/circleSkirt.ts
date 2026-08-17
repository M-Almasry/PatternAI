import type { PatternDraft, PatternPiece } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export type CircleSkirtType = "full" | "half" | "quarter";

export interface CircleSkirtPatternInput {
  waistCm: number;
  skirtLengthCm: number;
  circleType?: CircleSkirtType;
  easeAllowanceCm?: number;
  seamAllowanceMm?: number;
}

export function generateCircleSkirtPattern(input: CircleSkirtPatternInput): PatternDraft {
  const waistMm = cmToMm(input.waistCm);
  const lengthMm = cmToMm(input.skirtLengthCm || 70);
  const easeMm = cmToMm(input.easeAllowanceCm ?? 2.0);
  const sa = input.seamAllowanceMm ?? 15;
  const circleType = input.circleType || "half";

  // Radius calculation based on circle fraction:
  // Full Circle (360°): r = (Waist + Ease) / (2 * π)
  // Half Circle (180°): r = (Waist + Ease) / π
  // Quarter Circle (90°): r = 2 * (Waist + Ease) / π
  let waistRadiusMm: number;
  if (circleType === "full") {
    waistRadiusMm = (waistMm + easeMm) / (2 * Math.PI);
  } else if (circleType === "half") {
    waistRadiusMm = (waistMm + easeMm) / Math.PI;
  } else {
    waistRadiusMm = (2 * (waistMm + easeMm)) / Math.PI;
  }

  const hemRadiusMm = waistRadiusMm + lengthMm;

  // 1. SKIRT BODY PIECE (Quarter arc drawn on 90-degree corner)
  const x0 = sa + 20;
  const y0 = sa + 20;

  // Corner center at (x0 + hemRadiusMm, y0) or (x0, y0)
  // We place center at (x0, y0) and sweep from (x0 + r, y0) to (x0, y0 + r)
  const arcPath = `
    M ${x0 + waistRadiusMm} ${y0}
    A ${waistRadiusMm} ${waistRadiusMm} 0 0 1 ${x0} ${y0 + waistRadiusMm}
    L ${x0} ${y0 + hemRadiusMm}
    A ${hemRadiusMm} ${hemRadiusMm} 0 0 0 ${x0 + hemRadiusMm} ${y0}
    Z
  `.trim();

  const pieceWidth = hemRadiusMm + sa * 2 + 40;
  const pieceHeight = hemRadiusMm + sa * 2 + 40;

  const skirtName =
    circleType === "full"
      ? "تنورة دائرية كاملة (Full Circle 360°) - قص قطعتين نصف دائرة"
      : circleType === "half"
      ? "تنورة نصف كلوش (Half Circle 180°) - قص 1 على ثنية القماش"
      : "تنورة كلوش خفيف (Quarter Circle 90°) - قص 1 على ثنية القماش";

  const cutCount = circleType === "full" ? 2 : 1;

  const skirtPiece: PatternPiece = {
    id: "circle-skirt-body",
    name: skirtName,
    cutCount,
    widthMm: pieceWidth,
    heightMm: pieceHeight,
    cutOutline: arcPath,
    grainline: {
      start: { x: x0 + 40, y: y0 + 40 },
      end: { x: x0 + (hemRadiusMm * 0.7), y: y0 + (hemRadiusMm * 0.7) },
    },
    labels: [
      { text: "خط ثنية القماش (Fold Line)", x: x0 + 15, y: y0 + waistRadiusMm + 80, rotation: 90 },
      { text: "خط خياطة الجانب / السحاب", x: x0 + waistRadiusMm + 80, y: y0 + 15 },
      {
        text: `تنورة كلوش دائرية (${circleType}) | خصر: ${input.waistCm} سم | طول: ${input.skirtLengthCm || 70} سم`,
        x: x0 + (waistRadiusMm + hemRadiusMm) / 3,
        y: y0 + (waistRadiusMm + hemRadiusMm) / 3,
      },
      {
        text: `نصف قطر الخصر الهندسي R = ${Math.round(waistRadiusMm / 10)} سم | نصف قطر الحاشية = ${Math.round(hemRadiusMm / 10)} سم`,
        x: x0 + (waistRadiusMm + hemRadiusMm) / 3,
        y: y0 + (waistRadiusMm + hemRadiusMm) / 3 + 30,
        fontSize: 11,
      },
    ],
  };

  // 2. RECTANGULAR WAISTBAND PIECE (كمر الخصر المستقيم)
  const wbLengthMm = waistMm + easeMm + sa * 2 + 30; // 3cm button extension
  const wbHeightMm = 80; // 4cm folded waistband + seam allowances

  const wbX = sa + 20;
  const wbY = sa + 20;
  const wbCutPath = `
    M ${wbX} ${wbY}
    L ${wbX + wbLengthMm} ${wbY}
    L ${wbX + wbLengthMm} ${wbY + wbHeightMm}
    L ${wbX} ${wbY + wbHeightMm}
    Z
  `.trim();

  const waistbandPiece: PatternPiece = {
    id: "circle-skirt-waistband",
    name: "كمر الخصر المستقيم (قص 1 + حشوة فازلين)",
    cutCount: 1,
    widthMm: wbLengthMm + sa * 2 + 30,
    heightMm: wbHeightMm + sa * 2 + 30,
    cutOutline: wbCutPath,
    grainline: {
      start: { x: wbX + 30, y: wbY + wbHeightMm / 2 },
      end: { x: wbX + wbLengthMm - 30, y: wbY + wbHeightMm / 2 },
    },
    labels: [
      { text: `كمر خصر مستقيم (${input.waistCm} سم + 3 سم مرد زر)`, x: wbX + 40, y: wbY + 35 },
      { text: "يثنى بالمنتصف ويكوى مع الفازلين", x: wbX + 40, y: wbY + 55, fontSize: 10 },
    ],
  };

  const totalWidth = Math.max(pieceWidth, wbLengthMm + 100) + 120;
  const totalHeight = pieceHeight + wbHeightMm + 140;

  return {
    id: `circle-skirt-${Date.now()}`,
    title: `بترون تنورة كلوش دائرية (${circleType === "full" ? "دائرة كاملة" : circleType === "half" ? "نصف كلوش" : "ربع كلوش"})`,
    garmentType: "circle-skirt",
    totalWidthMm: totalWidth,
    totalHeightMm: totalHeight,
    pieces: [skirtPiece, waistbandPiece],
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      waist: input.waistCm,
      length: input.skirtLengthCm || 70,
      unit: "سم",
    },
  };
}
