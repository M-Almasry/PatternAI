import type { PatternDraft, PatternPiece, NecklineVariant } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export interface MermaidDressPatternInput {
  bustCm: number;
  waistCm: number;
  hipsCm: number;
  backLengthCm: number;
  shoulderWidthCm: number;
  dressLengthCm: number; // e.g. 140-150cm to floor
  kneeDepthCm?: number;  // Distance from waist to narrowest knee flare point (~55-60cm)
  flareWidthCm?: number; // Total flare width at bottom hem (~80-110cm per half)
  trainLengthCm?: number;// Extra train sweep for the back (e.g. 15-30cm)
  necklineVariant?: NecklineVariant;
  easeAllowanceCm?: number;
  seamAllowanceMm?: number;
}

export function generateMermaidDressPattern(input: MermaidDressPatternInput): PatternDraft {
  const bustMm = cmToMm(input.bustCm);
  const waistMm = cmToMm(input.waistCm);
  const hipsMm = cmToMm(input.hipsCm);
  const backLenMm = cmToMm(input.backLengthCm || 41);
  const totalLenMm = cmToMm(input.dressLengthCm || 140);
  const shoulderMm = cmToMm(input.shoulderWidthCm || 40);
  const kneeDepthMm = cmToMm(input.kneeDepthCm || 58);
  const flareWidthMm = cmToMm(input.flareWidthCm || 90);
  const trainMm = cmToMm(input.trainLengthCm || 20);
  const easeMm = cmToMm(input.easeAllowanceCm ?? 2.5); // Tight body-conscious ease
  const sa = input.seamAllowanceMm ?? 15;
  const neckline = input.necklineVariant || "sweetheart";

  const quarterBust = (bustMm + easeMm) / 4;
  const quarterWaist = (waistMm + easeMm * 0.3) / 4;
  const quarterHips = (hipsMm + easeMm * 0.4) / 4;
  const quarterKnee = quarterHips * 0.78; // Narrow knee point before trumpet flare
  const halfShoulder = shoulderMm / 2;
  const armholeDepth = bustMm / 10 + 120;
  const hipDepthMm = 200;

  // --- 1. FRONT MERMAID DRESS ---
  const fx0 = sa + 20;
  const fy0 = sa + 30;

  let f_neck_x = fx0 + 65;
  let f_neck_y = fy0 - 15;
  let f_neck_center_y = fy0 + 85;

  if (neckline === "v_neck") {
    f_neck_center_y = fy0 + 110;
    f_neck_x = fx0 + 75;
  } else if (neckline === "sweetheart") {
    f_neck_center_y = fy0 + 95;
    f_neck_x = fx0 + 80;
  } else if (neckline === "off_shoulder") {
    f_neck_center_y = fy0 + 70;
    f_neck_x = fx0 + halfShoulder - 10;
  }

  const f_shoulder_x = fx0 + halfShoulder;
  const f_shoulder_y = fy0 + 10;
  const f_armhole_x = fx0 + quarterBust;
  const f_armhole_y = fy0 + armholeDepth;
  const f_waist_x = fx0 + quarterWaist + 15;
  const f_waist_y = fy0 + backLenMm;
  const f_hip_x = fx0 + quarterHips;
  const f_hip_y = f_waist_y + hipDepthMm;
  const f_knee_x = fx0 + quarterKnee;
  const f_knee_y = f_waist_y + kneeDepthMm;
  const f_hem_x = fx0 + flareWidthMm;
  const f_hem_y = fy0 + totalLenMm;

  // Front Waist Dart
  const f_dart_x = fx0 + quarterWaist * 0.6;
  const f_dart_y_top = fy0 + armholeDepth - 15;
  const f_dart_y_bottom = f_waist_y + 110;
  const f_dart_w = 24;

  const frontCutPath = `
    M ${fx0} ${f_neck_center_y}
    ${
      neckline === "sweetheart"
        ? `C ${fx0 + 35} ${f_neck_center_y - 20}, ${f_neck_x - 20} ${f_neck_y + 20}, ${f_neck_x} ${f_neck_y}`
        : neckline === "v_neck"
        ? `L ${f_neck_x} ${f_neck_y}`
        : `Q ${fx0 + 30} ${f_neck_center_y - 10} ${f_neck_x} ${f_neck_y}`
    }
    L ${f_shoulder_x} ${f_shoulder_y}
    C ${f_shoulder_x - 10} ${f_shoulder_y + 55}, ${f_armhole_x - 25} ${f_armhole_y - 20}, ${f_armhole_x} ${f_armhole_y}
    Q ${f_waist_x + 5} ${(f_armhole_y + f_waist_y) / 2} ${f_waist_x} ${f_waist_y}
    Q ${f_hip_x + 5} ${(f_waist_y + f_hip_y) / 2} ${f_hip_x} ${f_hip_y}
    C ${f_hip_x - 5} ${(f_hip_y + f_knee_y) / 2}, ${f_knee_x + 10} ${f_knee_y - 30}, ${f_knee_x} ${f_knee_y}
    C ${f_knee_x + 20} ${f_knee_y + 80}, ${f_hem_x - 60} ${f_hem_y - 120}, ${f_hem_x} ${f_hem_y}
    Q ${(fx0 + f_hem_x) / 2} ${f_hem_y + 20} ${fx0} ${f_hem_y}
    Z
  `.trim();

  const frontDartPath = `
    M ${f_dart_x - f_dart_w / 2} ${f_waist_y}
    L ${f_dart_x} ${f_dart_y_top}
    L ${f_dart_x + f_dart_w / 2} ${f_waist_y}
    L ${f_dart_x} ${f_dart_y_bottom}
    Z
  `.trim();

  const f_w = Math.max(f_hem_x, f_hip_x) + sa + 40;
  const f_h = f_hem_y + sa + 45;

  const frontPiece: PatternPiece = {
    id: "mermaid-front",
    name: "فستان حورية البحر - الأمام (قص 1 على ثنية القماش)",
    cutCount: 1,
    widthMm: f_w,
    heightMm: f_h,
    cutOutline: frontCutPath,
    darts: [frontDartPath],
    grainline: {
      start: { x: fx0 + 45, y: fy0 + 60 },
      end: { x: fx0 + 45, y: f_hem_y - 100 },
    },
    labels: [
      { text: "الأمام - خط المنتصف على ثنية (CF Fold)", x: fx0 + 18, y: fy0 + 160, rotation: 90 },
      { text: `فستان حورية البحر (Mermaid Dress) | طول: ${input.dressLengthCm} سم`, x: fx0 + 60, y: fy0 + 260 },
      { text: `اتساع الكلوش السفلي ${input.flareWidthCm || 90} سم | تضييق الركبة`, x: fx0 + 60, y: fy0 + 295, fontSize: 11 },
    ],
  };

  // --- 2. BACK MERMAID DRESS (with extra train length) ---
  const bx0 = sa + 25;
  const by0 = sa + 30;

  const b_neck_x = bx0 + 65;
  const b_neck_y = by0 - 5;
  const b_shoulder_x = bx0 + halfShoulder;
  const b_shoulder_y = by0 + 18;
  const b_armhole_x = bx0 + quarterBust - 8;
  const b_armhole_y = by0 + armholeDepth - 10;
  const b_waist_x = bx0 + quarterWaist + 15;
  const b_waist_y = by0 + backLenMm;
  const b_hip_x = bx0 + quarterHips;
  const b_hip_y = b_waist_y + hipDepthMm;
  const b_knee_x = bx0 + quarterKnee;
  const b_knee_y = b_waist_y + kneeDepthMm;
  const b_hem_x = bx0 + flareWidthMm + 80; // wider flare at back
  const b_hem_y = by0 + totalLenMm + trainMm; // extended train length

  const b_dart_x = bx0 + quarterWaist * 0.55;
  const b_dart_y_top = by0 + armholeDepth - 30;
  const b_dart_y_bottom = b_waist_y + 130;
  const b_dart_w = 26;

  const backCutPath = `
    M ${sa + 10} ${by0 + 25}
    Q ${sa + 25} ${by0 + 5} ${b_neck_x} ${b_neck_y}
    L ${b_shoulder_x} ${b_shoulder_y}
    C ${b_shoulder_x - 5} ${b_shoulder_y + 50}, ${b_armhole_x - 20} ${b_armhole_y - 25}, ${b_armhole_x} ${b_armhole_y}
    Q ${b_waist_x + 5} ${(b_armhole_y + b_waist_y) / 2} ${b_waist_x} ${b_waist_y}
    Q ${b_hip_x + 5} ${(b_waist_y + b_hip_y) / 2} ${b_hip_x} ${b_hip_y}
    C ${b_hip_x - 5} ${(b_hip_y + b_knee_y) / 2}, ${b_knee_x + 10} ${b_knee_y - 30}, ${b_knee_x} ${b_knee_y}
    C ${b_knee_x + 20} ${b_knee_y + 80}, ${b_hem_x - 70} ${b_hem_y - 140}, ${b_hem_x} ${b_hem_y}
    Q ${(sa + 10 + b_hem_x) / 2} ${b_hem_y + 35} ${sa + 10} ${b_hem_y}
    Z
  `.trim();

  const backDartPath = `
    M ${b_dart_x - b_dart_w / 2} ${b_waist_y}
    L ${b_dart_x} ${b_dart_y_top}
    L ${b_dart_x + b_dart_w / 2} ${b_waist_y}
    L ${b_dart_x} ${b_dart_y_bottom}
    Z
  `.trim();

  const b_w = Math.max(b_hem_x, b_hip_x) + sa + 45;
  const b_h = b_hem_y + sa + 45;

  const backPiece: PatternPiece = {
    id: "mermaid-back",
    name: "فستان حورية البحر - الخلف (قص قطعتين متقابلتين مع ذيل)",
    cutCount: 2,
    widthMm: b_w,
    heightMm: b_h,
    cutOutline: backCutPath,
    darts: [backDartPath],
    grainline: {
      start: { x: bx0 + 50, y: by0 + 60 },
      end: { x: bx0 + 50, y: b_hem_y - 120 },
    },
    labels: [
      { text: "الخلف - خط السحاب والذيل الملكي (CB Zipper & Train)", x: sa + 12, y: by0 + 160, rotation: 90 },
      { text: "الخلف (قص 2 متقابلين)", x: bx0 + 60, y: by0 + 260 },
      { text: `ذيل ممتد +${input.trainLengthCm || 20} سم عن الأمام`, x: bx0 + 60, y: by0 + 295, fontSize: 11 },
    ],
  };

  const totalWidth = f_w + b_w + 140;
  const totalHeight = Math.max(f_h, b_h) + 140;

  return {
    id: `mermaid-${Date.now()}`,
    title: "بترون فستان حورية البحر (Mermaid Trumpet Dress)",
    garmentType: "mermaid-dress",
    totalWidthMm: totalWidth,
    totalHeightMm: totalHeight,
    pieces: [frontPiece, backPiece],
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      bust: input.bustCm,
      waist: input.waistCm,
      hips: input.hipsCm,
      length: input.dressLengthCm || 140,
      unit: "سم",
    },
  };
}
