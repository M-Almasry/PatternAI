import type { PatternDraft, PatternPiece } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export interface TrouserPatternInput {
  waistCm: number;        // محيط الخصر
  hipsCm: number;         // محيط الورك / الأرداف
  trouserLengthCm: number;// طول البنطلون الكلي من الخصر
  crotchDepthCm?: number; // طول الحجر / السرج (افتراضي: ربع الورك + 2 سم)
  hemWidthCm?: number;    // اتساع فتحة القدم السفلية (افتراضي: 22 سم مستقيم، أو أكثر لبالازو)
  easeAllowanceCm?: number;
  seamAllowanceMm?: number;
}

export function generateBasicTrouserPattern(input: TrouserPatternInput): PatternDraft {
  const waistMm = cmToMm(input.waistCm);
  const hipsMm = cmToMm(input.hipsCm);
  const totalLenMm = cmToMm(input.trouserLengthCm || 100);
  const crotchDepthMm = cmToMm(input.crotchDepthCm || input.hipsCm / 4 + 2);
  const hemWidthMm = cmToMm(input.hemWidthCm || 22);
  const easeMm = cmToMm(input.easeAllowanceCm ?? 4.0);
  const sa = input.seamAllowanceMm ?? 15;

  const quarterHips = (hipsMm + easeMm) / 4;
  const quarterWaist = (waistMm + easeMm * 0.4) / 4;

  // Crotch extensions
  const frontCrotchExtension = quarterHips / 4; // ~60mm
  const backCrotchExtension = quarterHips / 2;  // ~120mm (deeper curve for seat)

  const kneeLevelMm = totalLenMm * 0.55; // Standard knee level

  // 1. FRONT TROUSER PIECE
  const f_w = quarterHips + frontCrotchExtension + sa * 2 + 40;
  const f_h = totalLenMm + sa * 2 + 30;

  const fx0 = sa + frontCrotchExtension + 20;
  const fy0 = sa + 20;

  const f_waist_left = fx0 - quarterWaist - 15; // with dart allowance
  const f_waist_right = fx0;
  const f_hip_y = fy0 + 180;
  const f_crotch_y = fy0 + crotchDepthMm;
  const f_crotch_tip_x = fx0 + frontCrotchExtension;
  const f_knee_y = fy0 + kneeLevelMm;
  const f_hem_y = fy0 + totalLenMm;
  const f_crease_x = fx0 - quarterHips / 2;

  const f_hem_half = hemWidthMm / 2;
  const f_hem_left = f_crease_x - f_hem_half;
  const f_hem_right = f_crease_x + f_hem_half;

  // Front Waist Dart
  const f_dart_x = f_crease_x;
  const f_dart_len = 100;
  const f_dart_w = 20;

  const frontCutPath = `
    M ${f_waist_left} ${fy0}
    L ${f_dart_x - f_dart_w / 2} ${fy0}
    L ${f_dart_x} ${fy0 + f_dart_len}
    L ${f_dart_x + f_dart_w / 2} ${fy0}
    L ${f_waist_right} ${fy0}
    L ${f_waist_right} ${f_hip_y}
    Q ${f_waist_right} ${f_crotch_y - 15} ${f_crotch_tip_x} ${f_crotch_y}
    L ${f_crease_x + f_hem_half + 10} ${f_knee_y}
    L ${f_hem_right} ${f_hem_y}
    L ${f_hem_left} ${f_hem_y}
    L ${f_crease_x - f_hem_half - 10} ${f_knee_y}
    Q ${f_waist_left - 10} ${f_crotch_y} ${f_waist_left} ${fy0}
    Z
  `.trim();

  const frontPiece: PatternPiece = {
    id: "trouser-front",
    name: "بنطلون نسائي - الأمام (قص قطعتين متقابلتين)",
    cutCount: 2,
    widthMm: f_w,
    heightMm: f_h,
    cutOutline: frontCutPath,
    grainline: {
      start: { x: f_crease_x, y: fy0 + 40 },
      end: { x: f_crease_x, y: f_hem_y - 40 },
    },
    labels: [
      { text: "خط الكسرة والنسيج (Front Crease Line)", x: f_crease_x + 8, y: fy0 + 120, rotation: 90 },
      { text: `بنطلون نسائي - الأمام | خصر: ${input.waistCm} | ورك: ${input.hipsCm}`, x: f_crease_x, y: fy0 + 260 },
      { text: "سحاب أمامي أو جانبي مخفي", x: f_crease_x, y: fy0 + 290, fontSize: 11 },
    ],
  };

  // 2. BACK TROUSER PIECE (Extended Rise & Seat Curve)
  const b_w = quarterHips + backCrotchExtension + sa * 2 + 50;
  const b_h = totalLenMm + sa * 2 + 50;

  const bx0 = sa + backCrotchExtension + 30;
  const by0 = sa + 40; // 3-4cm higher back waist for sitting comfort

  const b_waist_left = bx0 - quarterWaist - 25;
  const b_waist_right = bx0 - 20;
  const b_waist_top_right = b_waist_right + 15;
  const b_waist_top_y = by0 - 35; // raised back rise

  const b_crotch_y = by0 + crotchDepthMm + 15;
  const b_crotch_tip_x = bx0 + backCrotchExtension;
  const b_knee_y = by0 + kneeLevelMm;
  const b_hem_y = by0 + totalLenMm;
  const b_crease_x = bx0 - quarterHips / 2;

  const b_hem_half = (hemWidthMm + 20) / 2; // back hem is ~2cm wider
  const b_hem_left = b_crease_x - b_hem_half;
  const b_hem_right = b_crease_x + b_hem_half;

  // Back Dart
  const b_dart_x = b_crease_x;
  const b_dart_len = 120;
  const b_dart_w = 25;

  const backCutPath = `
    M ${b_waist_left} ${by0}
    L ${b_dart_x - b_dart_w / 2} ${by0 - 15}
    L ${b_dart_x} ${by0 + b_dart_len}
    L ${b_dart_x + b_dart_w / 2} ${by0 - 15}
    L ${b_waist_top_right} ${b_waist_top_y}
    Q ${b_waist_right - 10} ${b_crotch_y - 40} ${b_crotch_tip_x} ${b_crotch_y}
    L ${b_crease_x + b_hem_half + 15} ${b_knee_y}
    L ${b_hem_right} ${b_hem_y}
    L ${b_hem_left} ${b_hem_y}
    L ${b_crease_x - b_hem_half - 15} ${b_knee_y}
    Q ${b_waist_left - 15} ${b_crotch_y} ${b_waist_left} ${by0}
    Z
  `.trim();

  const backPiece: PatternPiece = {
    id: "trouser-back",
    name: "بنطلون نسائي - الخلف (قص قطعتين متقابلتين)",
    cutCount: 2,
    widthMm: b_w,
    heightMm: b_h,
    cutOutline: backCutPath,
    grainline: {
      start: { x: b_crease_x, y: by0 + 40 },
      end: { x: b_crease_x, y: b_hem_y - 40 },
    },
    labels: [
      { text: "الخلف - خط السرج المرتفع (Back Rise)", x: b_crease_x + 8, y: by0 + 120, rotation: 90 },
      { text: `بنطلون نسائي - الخلف (قص 2)`, x: b_crease_x, y: by0 + 260 },
      { text: "ارتفاع الخصر الخلفي للجلوس المريح", x: b_crease_x, y: by0 + 290, fontSize: 11 },
    ],
  };

  const totalWidth = f_w + b_w + 60;
  const totalHeight = Math.max(f_h, b_h) + 40;

  return {
    id: `trouser-${Date.now()}`,
    title: "بترون البنطلون النسائي الأساسي (Women's Trouser Block)",
    garmentType: "womens-trouser",
    totalWidthMm: totalWidth,
    totalHeightMm: totalHeight,
    pieces: [frontPiece, backPiece],
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      waist: input.waistCm,
      hips: input.hipsCm,
      length: input.trouserLengthCm || 100,
      unit: "سم",
    },
  };
}
