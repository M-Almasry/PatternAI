import type { PatternDraft, PatternPiece, NecklineVariant } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export interface FittedDressPatternInput {
  bustCm: number;
  waistCm: number;
  hipsCm: number;
  backLengthCm: number;
  shoulderWidthCm: number;
  dressLengthCm: number;
  neckCircumferenceCm?: number;
  necklineVariant?: NecklineVariant;
  easeAllowanceCm?: number;
  seamAllowanceMm?: number;
}

export function generateFittedDressPattern(input: FittedDressPatternInput): PatternDraft {
  const bustMm = cmToMm(input.bustCm);
  const waistMm = cmToMm(input.waistCm);
  const hipsMm = cmToMm(input.hipsCm);
  const backLenMm = cmToMm(input.backLengthCm || 41);
  const totalLenMm = cmToMm(input.dressLengthCm || 105);
  const shoulderMm = cmToMm(input.shoulderWidthCm || 40);
  const neckMm = cmToMm(input.neckCircumferenceCm || 36);
  // Fitted dress has tailored snug ease (2.5 to 3.5 cm)
  const easeMm = cmToMm(input.easeAllowanceCm ?? 3.0);
  const sa = input.seamAllowanceMm ?? 15;
  const neckline = input.necklineVariant || "round";

  const quarterBust = (bustMm + easeMm) / 4;
  const quarterWaist = (waistMm + easeMm * 0.35) / 4;
  const quarterHips = (hipsMm + easeMm * 0.5) / 4;
  const halfShoulder = shoulderMm / 2;
  const neckRadius = neckMm / (2 * Math.PI) + 4; // ~62mm
  const armholeDepth = bustMm / 10 + 120;
  const hipDepthMm = 200; // 20cm below waist

  // --- 1. FRONT FITTED DRESS PIECE ---
  const fx0 = sa + 20;
  const fy0 = sa + 30;

  // Neckline geometry based on variant
  let f_neck_x = fx0 + neckRadius;
  let f_neck_y = fy0 - 15;
  let f_neck_center_y = fy0 + neckRadius + 15;

  if (neckline === "v_neck") {
    f_neck_center_y = fy0 + neckRadius + 75;
    f_neck_x = fx0 + neckRadius + 10;
  } else if (neckline === "square") {
    f_neck_center_y = fy0 + neckRadius + 50;
    f_neck_x = fx0 + neckRadius + 20;
  } else if (neckline === "sweetheart") {
    f_neck_center_y = fy0 + neckRadius + 60;
    f_neck_x = fx0 + neckRadius + 15;
  } else if (neckline === "boat") {
    f_neck_center_y = fy0 + 10;
    f_neck_x = fx0 + halfShoulder - 25;
  }

  const f_shoulder_x = fx0 + halfShoulder;
  const f_shoulder_y = fy0 + 10;
  const f_armhole_x = fx0 + quarterBust;
  const f_armhole_y = fy0 + armholeDepth;
  const f_waist_x = fx0 + quarterWaist + 20; // 2cm waist intake allowance
  const f_waist_y = fy0 + backLenMm;
  const f_hip_x = fx0 + quarterHips;
  const f_hip_y = f_waist_y + hipDepthMm;
  const f_hem_x = fx0 + quarterHips - 10; // slight pencil taper at hem (-1cm)
  const f_hem_y = fy0 + totalLenMm;

  // Front Waist Dart (extends from bust down into hip area)
  const f_dart_x = fx0 + quarterWaist * 0.6;
  const f_dart_y_top = fy0 + armholeDepth - 10;
  const f_dart_y_bottom = f_waist_y + 120;
  const f_dart_w = 26;

  const frontCutPath = `
    M ${fx0} ${f_neck_center_y}
    ${
      neckline === "v_neck"
        ? `L ${f_neck_x} ${f_neck_y}`
        : neckline === "square"
        ? `L ${f_neck_x} ${f_neck_center_y} L ${f_neck_x} ${f_neck_y}`
        : `Q ${fx0 + neckRadius * 0.4} ${f_neck_center_y - 5} ${f_neck_x} ${f_neck_y}`
    }
    L ${f_shoulder_x} ${f_shoulder_y}
    C ${f_shoulder_x - 10} ${f_shoulder_y + 55}, ${f_armhole_x - 25} ${f_armhole_y - 20}, ${f_armhole_x} ${f_armhole_y}
    Q ${f_waist_x + 5} ${(f_armhole_y + f_waist_y) / 2} ${f_waist_x} ${f_waist_y}
    Q ${f_hip_x + 5} ${(f_waist_y + f_hip_y) / 2} ${f_hip_x} ${f_hip_y}
    L ${f_hem_x} ${f_hem_y}
    L ${fx0} ${f_hem_y}
    Z
  `.trim();

  const frontDartPath = `
    M ${f_dart_x - f_dart_w / 2} ${f_waist_y}
    L ${f_dart_x} ${f_dart_y_top}
    L ${f_dart_x + f_dart_w / 2} ${f_waist_y}
    L ${f_dart_x} ${f_dart_y_bottom}
    Z
  `.trim();

  const f_w = Math.max(f_armhole_x, f_hip_x) + sa + 40;
  const f_h = f_hem_y + sa + 40;

  const frontPiece: PatternPiece = {
    id: "fitted-dress-front",
    name: "فستان مجسم مخصر - الأمام (قص 1 على ثنية القماش)",
    cutCount: 1,
    widthMm: f_w,
    heightMm: f_h,
    cutOutline: frontCutPath,
    darts: [frontDartPath],
    grainline: {
      start: { x: fx0 + 40, y: fy0 + 60 },
      end: { x: fx0 + 40, y: f_hem_y - 80 },
    },
    labels: [
      { text: "الأمام - خط المنتصف على ثنية القماش (CF Fold)", x: fx0 + 18, y: fy0 + 150, rotation: 90 },
      { text: `فستان مجسم (Fitted Sheath) | صدر: ${input.bustCm} | خصر: ${input.waistCm} | ورك: ${input.hipsCm}`, x: fx0 + 60, y: fy0 + 260 },
      { text: `ياقة: ${neckline} | هامش خياطة 1.5 سم متضمن`, x: fx0 + 60, y: fy0 + 295, fontSize: 11 },
    ],
  };

  // --- 2. BACK FITTED DRESS PIECE ---
  const bx0 = sa + 25; // Zipper seam allowance included
  const by0 = sa + 30;

  const b_neck_x = bx0 + neckRadius;
  const b_neck_y = by0 - 5;
  const b_shoulder_x = bx0 + halfShoulder;
  const b_shoulder_y = by0 + 18;
  const b_armhole_x = bx0 + quarterBust - 8;
  const b_armhole_y = by0 + armholeDepth - 10;
  const b_waist_x = bx0 + quarterWaist + 18;
  const b_waist_y = by0 + backLenMm;
  const b_hip_x = bx0 + quarterHips;
  const b_hip_y = b_waist_y + hipDepthMm;
  const b_hem_x = bx0 + quarterHips - 10;
  const b_hem_y = by0 + totalLenMm;

  // Back Dart (longer & deeper)
  const b_dart_x = bx0 + quarterWaist * 0.55;
  const b_dart_y_top = by0 + armholeDepth - 35;
  const b_dart_y_bottom = b_waist_y + 140;
  const b_dart_w = 28;

  const backCutPath = `
    M ${sa + 10} ${by0 + 25}
    Q ${sa + 25} ${by0 + 5} ${b_neck_x} ${b_neck_y}
    L ${b_shoulder_x} ${b_shoulder_y}
    C ${b_shoulder_x - 5} ${b_shoulder_y + 50}, ${b_armhole_x - 20} ${b_armhole_y - 25}, ${b_armhole_x} ${b_armhole_y}
    Q ${b_waist_x + 5} ${(b_armhole_y + b_waist_y) / 2} ${b_waist_x} ${b_waist_y}
    Q ${b_hip_x + 5} ${(b_waist_y + b_hip_y) / 2} ${b_hip_x} ${b_hip_y}
    L ${b_hem_x} ${b_hem_y}
    L ${sa + 10} ${b_hem_y}
    Z
  `.trim();

  const backDartPath = `
    M ${b_dart_x - b_dart_w / 2} ${b_waist_y}
    L ${b_dart_x} ${b_dart_y_top}
    L ${b_dart_x + b_dart_w / 2} ${b_waist_y}
    L ${b_dart_x} ${b_dart_y_bottom}
    Z
  `.trim();

  const b_w = Math.max(b_armhole_x, b_hip_x) + sa + 40;
  const b_h = b_hem_y + sa + 40;

  const backPiece: PatternPiece = {
    id: "fitted-dress-back",
    name: "فستان مجسم مخصر - الخلف (قص قطعتين متقابلتين للسحاب)",
    cutCount: 2,
    widthMm: b_w,
    heightMm: b_h,
    cutOutline: backCutPath,
    darts: [backDartPath],
    grainline: {
      start: { x: bx0 + 50, y: by0 + 60 },
      end: { x: bx0 + 50, y: b_hem_y - 80 },
    },
    labels: [
      { text: "الخلف - خط السحاب وفتحة المشي (CB Zipper & Slit)", x: sa + 12, y: by0 + 150, rotation: 90 },
      { text: "الخلف (قص 2 متقابلين مع بنسة الخصر)", x: bx0 + 60, y: by0 + 260 },
      { text: "سحاب مخفي بطول 55-60 سم", x: bx0 + 60, y: by0 + 295, fontSize: 11 },
    ],
  };

  const totalWidth = f_w + b_w + 140;
  const totalHeight = Math.max(f_h, b_h) + 140;

  return {
    id: `fitted-dress-${Date.now()}`,
    title: "بترون الفستان المجسم المخصر (Fitted Sheath Dress)",
    garmentType: "fitted-dress",
    totalWidthMm: totalWidth,
    totalHeightMm: totalHeight,
    pieces: [frontPiece, backPiece],
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      bust: input.bustCm,
      waist: input.waistCm,
      hips: input.hipsCm,
      length: input.dressLengthCm || 105,
      unit: "سم",
    },
  };
}
