import type { PatternDraft, PatternPiece } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export interface SkirtPatternInput {
  waistCm: number;
  hipsCm: number;
  skirtLengthCm: number;
  easeAllowanceCm?: number;
  seamAllowanceMm?: number;
  flareAngleDeg?: number; // 0 for straight, 5-15 for A-line
}

export function generateBasicSkirtPattern(input: SkirtPatternInput): PatternDraft {
  const waistMm = cmToMm(input.waistCm);
  const hipsMm = cmToMm(input.hipsCm);
  const lengthMm = cmToMm(input.skirtLengthCm || 65);
  const easeMm = cmToMm(input.easeAllowanceCm ?? 4.0);
  const sa = input.seamAllowanceMm ?? 15; // 1.5 cm seam allowance default
  const flareAngle = input.flareAngleDeg ?? 0;

  // Hip depth (standard 200mm below waist)
  const hipDepthMm = 200;

  // Quarter measurements + ease
  const quarterHips = (hipsMm + easeMm) / 4;
  const quarterWaist = (waistMm + easeMm * 0.5) / 4;

  // Dart suppression calculation (total difference between hip and waist)
  const totalDifference = quarterHips - quarterWaist;
  const sideSuppression = Math.min(totalDifference * 0.5, 30); // max 30mm at side seam
  const dartSuppression = totalDifference - sideSuppression;

  // Front Piece (Cut 1 on fold)
  // Width at hip = quarterHips, Height = lengthMm + hem (30mm)
  const hemAllowance = 30; // 3cm hem
  const frontFlareExtra = Math.tan((flareAngle * Math.PI) / 180) * (lengthMm - hipDepthMm);
  const frontBottomWidth = quarterHips + frontFlareExtra;

  // Front Dart: Positioned ~ 1/3 of front waist from center fold
  const frontDartX = quarterWaist * 0.5;
  const frontDartWidth = Math.max(15, dartSuppression * 0.7);
  const frontDartLength = 100; // 10cm depth

  // 1. FRONT PIECE SVG PATH
  const f_w = quarterHips + frontFlareExtra + sa * 2;
  const f_h = lengthMm + hemAllowance + sa * 2;

  // Local coordinates inside front piece (origin with SA margin)
  const fx0 = sa;
  const fy0 = sa;
  const f_waist_end_x = fx0 + quarterHips - sideSuppression;
  const f_waist_end_y = fy0 - 10; // slight 1cm waist dip at side
  const f_hip_x = fx0 + quarterHips;
  const f_hip_y = fy0 + hipDepthMm;
  const f_hem_x = fx0 + frontBottomWidth;
  const f_hem_y = fy0 + lengthMm + hemAllowance;

  // Front Cut Path
  const frontCutPath = `
    M ${fx0} ${fy0}
    L ${fx0 + frontDartX - frontDartWidth / 2} ${fy0}
    L ${fx0 + frontDartX} ${fy0 + frontDartLength}
    L ${fx0 + frontDartX + frontDartWidth / 2} ${fy0}
    Q ${(fx0 + f_waist_end_x) / 2} ${fy0 - 5} ${f_waist_end_x} ${f_waist_end_y}
    Q ${f_hip_x + 5} ${(f_waist_end_y + f_hip_y) / 2} ${f_hip_x} ${f_hip_y}
    L ${f_hem_x} ${f_hem_y}
    L ${fx0} ${f_hem_y}
    Z
  `.trim();

  // Front Piece definition
  const frontPiece: PatternPiece = {
    id: "skirt-front",
    name: "تنورة - الأمام (قص 1 على ثنية القماش)",
    cutCount: 1,
    widthMm: f_w,
    heightMm: f_h,
    cutOutline: frontCutPath,
    grainline: {
      start: { x: fx0 + 40, y: fy0 + 50 },
      end: { x: fx0 + 40, y: f_hem_y - 50 },
    },
    labels: [
      { text: "الأمام - خط ثنية القماش (Center Front Fold)", x: fx0 + 15, y: fy0 + 120, rotation: 90 },
      { text: `تنورة مستقيمة | خصر: ${input.waistCm} سم | ورك: ${input.hipsCm} سم`, x: fx0 + 50, y: fy0 + 220 },
      { text: "هامش خياطة 1.5 سم مدمج", x: fx0 + 50, y: fy0 + 250, fontSize: 11 },
    ],
  };

  // 2. BACK PIECE (Cut 2 mirrored for zipper)
  const backDartX = quarterWaist * 0.45;
  const backDartWidth = Math.max(20, dartSuppression);
  const backDartLength = 130; // 13cm depth (longer in back)
  const backFlareExtra = frontFlareExtra;
  const backBottomWidth = quarterHips + backFlareExtra;

  const bx0 = sa + 20; // 20mm extra for back zipper seam
  const by0 = sa;
  const b_waist_end_x = bx0 + quarterHips - sideSuppression;
  const b_waist_end_y = by0 - 10;
  const b_hip_x = bx0 + quarterHips;
  const b_hip_y = by0 + hipDepthMm;
  const b_hem_x = bx0 + backBottomWidth;
  const b_hem_y = by0 + lengthMm + hemAllowance;

  const backCutPath = `
    M ${sa} ${by0}
    L ${bx0 + backDartX - backDartWidth / 2} ${by0}
    L ${bx0 + backDartX} ${by0 + backDartLength}
    L ${bx0 + backDartX + backDartWidth / 2} ${by0}
    Q ${(bx0 + b_waist_end_x) / 2} ${by0 - 5} ${b_waist_end_x} ${b_waist_end_y}
    Q ${b_hip_x + 5} ${(b_waist_end_y + b_hip_y) / 2} ${b_hip_x} ${b_hip_y}
    L ${b_hem_x} ${b_hem_y}
    L ${sa} ${b_hem_y}
    Z
  `.trim();

  const backPiece: PatternPiece = {
    id: "skirt-back",
    name: "تنورة - الخلف (قص 2 متقابلين للسحاب)",
    cutCount: 2,
    widthMm: f_w + 30,
    heightMm: f_h,
    cutOutline: backCutPath,
    grainline: {
      start: { x: bx0 + 50, y: by0 + 50 },
      end: { x: bx0 + 50, y: b_hem_y - 50 },
    },
    labels: [
      { text: "الخلف - خط السحاب (Center Back / Zipper Line)", x: sa + 12, y: by0 + 120, rotation: 90 },
      { text: "الخلف (قص قطعتين)", x: bx0 + 50, y: by0 + 220 },
      { text: "سحاب خلفي بطول 20 سم", x: bx0 + 50, y: by0 + 250, fontSize: 11 },
    ],
  };

  const totalWidth = f_w + backPiece.widthMm + 60;
  const totalHeight = Math.max(f_h, backPiece.heightMm) + 40;

  return {
    id: `skirt-${Date.now()}`,
    title: "بترون تنورة أساسية كلاسيكية",
    garmentType: "basic-skirt",
    totalWidthMm: totalWidth,
    totalHeightMm: totalHeight,
    pieces: [frontPiece, backPiece],
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      waist: input.waistCm,
      hips: input.hipsCm,
      length: input.skirtLengthCm || 65,
      unit: "سم",
    },
  };
}
