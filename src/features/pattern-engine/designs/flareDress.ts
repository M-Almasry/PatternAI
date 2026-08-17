import type { PatternDraft, PatternPiece, NecklineVariant } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export interface FlareDressPatternInput {
  bustCm: number;
  waistCm: number;
  hipsCm: number;
  backLengthCm: number;
  shoulderWidthCm: number;
  dressLengthCm: number;
  necklineVariant?: NecklineVariant;
  easeAllowanceCm?: number;
  seamAllowanceMm?: number;
}

export function generateFlareDressPattern(input: FlareDressPatternInput): PatternDraft {
  const bustMm = cmToMm(input.bustCm);
  const waistMm = cmToMm(input.waistCm);
  const hipsMm = cmToMm(input.hipsCm);
  const backLenMm = cmToMm(input.backLengthCm || 41);
  const totalLenMm = cmToMm(input.dressLengthCm || 110);
  const shoulderMm = cmToMm(input.shoulderWidthCm || 40);
  const easeMm = cmToMm(input.easeAllowanceCm ?? 5.0);
  const sa = input.seamAllowanceMm ?? 15;
  const neckline = input.necklineVariant || "round";

  const quarterBust = (bustMm + easeMm) / 4;
  const quarterWaist = (waistMm + easeMm * 0.4) / 4;
  const quarterHips = (hipsMm + easeMm) / 4;
  const flareHemWidth = quarterHips * 1.5; // generous A-line flare

  const halfShoulder = shoulderMm / 2;
  const armholeDepth = bustMm / 10 + 120;

  // 1. FRONT DRESS
  const fx0 = sa + 20;
  const fy0 = sa + 30;

  let f_neck_x = fx0 + 68;
  let f_neck_y = fy0 - 15;
  let f_neck_center_y = fy0 + 80;

  if (neckline === "v_neck") {
    f_neck_center_y = fy0 + 115;
  } else if (neckline === "sweetheart") {
    f_neck_center_y = fy0 + 95;
    f_neck_x = fx0 + 75;
  } else if (neckline === "square") {
    f_neck_center_y = fy0 + 90;
    f_neck_x = fx0 + 80;
  } else if (neckline === "boat") {
    f_neck_center_y = fy0 + 15;
    f_neck_x = fx0 + halfShoulder - 20;
  }

  const f_shoulder_x = fx0 + halfShoulder;
  const f_shoulder_y = fy0 + 10;
  const f_armhole_x = fx0 + quarterBust;
  const f_armhole_y = fy0 + armholeDepth;
  const f_waist_x = fx0 + quarterWaist + 15;
  const f_waist_y = fy0 + backLenMm;
  const f_hip_x = fx0 + quarterHips + 10;
  const f_hip_y = f_waist_y + 200;
  const f_hem_x = fx0 + flareHemWidth;
  const f_hem_y = fy0 + totalLenMm;

  const frontCutPath = `
    M ${fx0} ${f_neck_center_y}
    ${
      neckline === "v_neck"
        ? `L ${f_neck_x} ${f_neck_y}`
        : neckline === "square"
        ? `L ${f_neck_x} ${f_neck_center_y} L ${f_neck_x} ${f_neck_y}`
        : neckline === "sweetheart"
        ? `C ${fx0 + 35} ${f_neck_center_y - 20}, ${f_neck_x - 15} ${f_neck_y + 20}, ${f_neck_x} ${f_neck_y}`
        : `Q ${fx0 + 35} ${f_neck_center_y - 10} ${f_neck_x} ${f_neck_y}`
    }
    L ${f_shoulder_x} ${f_shoulder_y}
    C ${f_shoulder_x - 10} ${f_shoulder_y + 60}, ${f_armhole_x - 30} ${f_armhole_y - 20}, ${f_armhole_x} ${f_armhole_y}
    Q ${f_waist_x + 5} ${(f_armhole_y + f_waist_y) / 2} ${f_waist_x} ${f_waist_y}
    Q ${f_hip_x + 5} ${(f_waist_y + f_hip_y) / 2} ${f_hip_x} ${f_hip_y}
    L ${f_hem_x} ${f_hem_y}
    Q ${(fx0 + f_hem_x) / 2} ${f_hem_y + 10} ${fx0} ${f_hem_y}
    Z
  `.trim();

  const f_w = f_hem_x + sa + 40;
  const f_h = f_hem_y + sa + 40;

  const frontPiece: PatternPiece = {
    id: "dress-front",
    name: "فستان واسع (A-Line) - الأمام (قص 1 على ثنية القماش)",
    cutCount: 1,
    widthMm: f_w,
    heightMm: f_h,
    cutOutline: frontCutPath,
    grainline: {
      start: { x: fx0 + 50, y: fy0 + 50 },
      end: { x: fx0 + 50, y: f_hem_y - 80 },
    },
    labels: [
      { text: "الأمام - خط المنتصف على ثنية القماش", x: fx0 + 20, y: fy0 + 150, rotation: 90 },
      { text: `فستان A-Line كامل | طول: ${input.dressLengthCm} سم`, x: fx0 + 70, y: fy0 + 240 },
      { text: `ياقة: ${neckline} | هامش 1.5 سم`, x: fx0 + 70, y: fy0 + 270, fontSize: 11 },
    ],
  };

  // 2. BACK DRESS
  const bx0 = sa + 25;
  const by0 = sa + 30;

  const b_neck_x = bx0 + 68;
  const b_neck_y = by0 - 5;
  const b_shoulder_x = bx0 + halfShoulder;
  const b_shoulder_y = by0 + 18;
  const b_armhole_x = bx0 + quarterBust - 10;
  const b_armhole_y = by0 + armholeDepth - 10;
  const b_waist_x = bx0 + quarterWaist + 15;
  const b_waist_y = by0 + backLenMm;
  const b_hip_x = bx0 + quarterHips + 10;
  const b_hip_y = b_waist_y + 200;
  const b_hem_x = bx0 + flareHemWidth;
  const b_hem_y = by0 + totalLenMm;

  const backCutPath = `
    M ${sa + 10} ${by0 + 25}
    Q ${sa + 25} ${by0 + 5} ${b_neck_x} ${b_neck_y}
    L ${b_shoulder_x} ${b_shoulder_y}
    C ${b_shoulder_x - 5} ${b_shoulder_y + 50}, ${b_armhole_x - 20} ${b_armhole_y - 30}, ${b_armhole_x} ${b_armhole_y}
    Q ${b_waist_x + 5} ${(b_armhole_y + b_waist_y) / 2} ${b_waist_x} ${b_waist_y}
    Q ${b_hip_x + 5} ${(b_waist_y + b_hip_y) / 2} ${b_hip_x} ${b_hip_y}
    L ${b_hem_x} ${b_hem_y}
    Q ${(sa + 10 + b_hem_x) / 2} ${b_hem_y + 10} ${sa + 10} ${b_hem_y}
    Z
  `.trim();

  const b_w = b_hem_x + sa + 40;
  const b_h = b_hem_y + sa + 40;

  const backPiece: PatternPiece = {
    id: "dress-back",
    name: "فستان واسع (A-Line) - الخلف (قص قطعتين للسحاب)",
    cutCount: 2,
    widthMm: b_w,
    heightMm: b_h,
    cutOutline: backCutPath,
    grainline: {
      start: { x: bx0 + 50, y: by0 + 50 },
      end: { x: bx0 + 50, y: b_hem_y - 80 },
    },
    labels: [
      { text: "الخلف - خط السحاب الخلفي (CB Zipper)", x: sa + 12, y: by0 + 150, rotation: 90 },
      { text: "الخلف (قص 2 متقابلين)", x: bx0 + 70, y: by0 + 240 },
    ],
  };

  const totalWidth = f_w + b_w + 140;
  const totalHeight = Math.max(f_h, b_h) + 140;

  return {
    id: `dress-${Date.now()}`,
    title: `بترون فستان واسع (${neckline === "v_neck" ? "ياقة سبعة" : neckline === "sweetheart" ? "ياقة قلب" : neckline === "boat" ? "ياقة قارب" : "A-Line Dress"})`,
    garmentType: "a-line-dress",
    totalWidthMm: totalWidth,
    totalHeightMm: totalHeight,
    pieces: [frontPiece, backPiece],
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      bust: input.bustCm,
      waist: input.waistCm,
      hips: input.hipsCm,
      length: input.dressLengthCm || 110,
      unit: "سم",
    },
  };
}
