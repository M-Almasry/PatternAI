import type { PatternDraft, PatternPiece, NecklineVariant } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export interface BodicePatternInput {
  bustCm: number;
  waistCm: number;
  backLengthCm: number;
  shoulderWidthCm: number;
  neckCircumferenceCm?: number;
  necklineVariant?: NecklineVariant;
  easeAllowanceCm?: number;
  seamAllowanceMm?: number;
}

export function generateBodiceBlockPattern(input: BodicePatternInput): PatternDraft {
  const bustMm = cmToMm(input.bustCm);
  const waistMm = cmToMm(input.waistCm);
  const backLenMm = cmToMm(input.backLengthCm || 41);
  const shoulderMm = cmToMm(input.shoulderWidthCm || 40);
  const neckMm = cmToMm(input.neckCircumferenceCm || 36);
  const easeMm = cmToMm(input.easeAllowanceCm ?? 5.0);
  const sa = input.seamAllowanceMm ?? 15;
  const neckline = input.necklineVariant || "round";

  // Key proportional geometric calculations
  const quarterBust = (bustMm + easeMm) / 4;
  const quarterWaist = (waistMm + easeMm * 0.4) / 4;
  const neckRadius = neckMm / (2 * Math.PI) + 5; // ~65mm
  const halfShoulder = shoulderMm / 2;
  const armholeDepth = bustMm / 10 + 120; // ~210mm from neck point

  // 1. FRONT BODICE PIECE
  const fx0 = sa + 20;
  const fy0 = sa + 30;

  // Points for front neckline
  let f_neck_x = fx0 + neckRadius;
  let f_neck_y = fy0 - 15;
  let f_neck_center_y = fy0 + neckRadius + 15;

  if (neckline === "v_neck") {
    f_neck_center_y = fy0 + neckRadius + 70;
  } else if (neckline === "square") {
    f_neck_center_y = fy0 + neckRadius + 45;
    f_neck_x = fx0 + neckRadius + 15;
  } else if (neckline === "sweetheart") {
    f_neck_center_y = fy0 + neckRadius + 55;
    f_neck_x = fx0 + neckRadius + 12;
  } else if (neckline === "boat") {
    f_neck_center_y = fy0 + 10;
    f_neck_x = fx0 + halfShoulder - 25;
  }

  const f_shoulder_x = fx0 + halfShoulder;
  const f_shoulder_y = fy0 + 10;
  const f_armhole_x = fx0 + quarterBust;
  const f_armhole_y = fy0 + armholeDepth;
  const f_side_waist_x = fx0 + quarterWaist + 25;
  const f_side_waist_y = fy0 + backLenMm + 20;
  const f_center_waist_x = fx0;
  const f_center_waist_y = fy0 + backLenMm + 25;

  // Front Waist Dart
  const f_dart_x = fx0 + 95;
  const f_dart_y_top = fy0 + armholeDepth - 20;
  const f_dart_w = 28;

  const frontCutPath = `
    M ${fx0} ${f_neck_center_y}
    ${
      neckline === "v_neck"
        ? `L ${f_neck_x} ${f_neck_y}`
        : neckline === "square"
        ? `L ${f_neck_x} ${f_neck_center_y} L ${f_neck_x} ${f_neck_y}`
        : neckline === "sweetheart"
        ? `C ${fx0 + 30} ${f_neck_center_y - 15}, ${f_neck_x - 15} ${f_neck_y + 20}, ${f_neck_x} ${f_neck_y}`
        : `Q ${fx0 + neckRadius / 2} ${f_neck_center_y - 10} ${f_neck_x} ${f_neck_y}`
    }
    L ${f_shoulder_x} ${f_shoulder_y}
    C ${f_shoulder_x - 10} ${f_shoulder_y + 60}, ${f_armhole_x - 30} ${f_armhole_y - 20}, ${f_armhole_x} ${f_armhole_y}
    L ${f_side_waist_x} ${f_side_waist_y}
    L ${f_dart_x + f_dart_w / 2} ${f_side_waist_y}
    L ${f_dart_x} ${f_dart_y_top}
    L ${f_dart_x - f_dart_w / 2} ${f_side_waist_y}
    L ${f_center_waist_x} ${f_center_waist_y}
    Z
  `.trim();

  const f_w = Math.max(f_armhole_x, f_side_waist_x) + sa + 35;
  const f_h = f_center_waist_y + sa + 35;

  const frontPiece: PatternPiece = {
    id: "bodice-front",
    name: "كورساج / بلوزة - الأمام (قص 1 على ثنية القماش)",
    cutCount: 1,
    widthMm: f_w,
    heightMm: f_h,
    cutOutline: frontCutPath,
    grainline: {
      start: { x: fx0 + 35, y: fy0 + 40 },
      end: { x: fx0 + 35, y: f_center_waist_y - 40 },
    },
    labels: [
      { text: "الأمام - خط المنتصف على ثنية (CF Fold)", x: fx0 + 15, y: fy0 + 100, rotation: 90 },
      { text: `كورساج أساسي | صدر: ${input.bustCm} | خصر: ${input.waistCm}`, x: fx0 + 50, y: fy0 + 160 },
      { text: `ياقة: ${neckline} | هامش خياطة 1.5 سم مدمج`, x: fx0 + 50, y: fy0 + 190, fontSize: 11 },
    ],
  };

  // 2. BACK BODICE PIECE
  const bx0 = sa + 25; // 2.5cm zipper allowance
  const by0 = sa + 30;
  const b_neck_x = bx0 + neckRadius;
  const b_neck_y = by0 - 5;
  const b_shoulder_x = bx0 + halfShoulder;
  const b_shoulder_y = by0 + 18;
  const b_armhole_x = bx0 + quarterBust - 10;
  const b_armhole_y = by0 + armholeDepth - 10;
  const b_side_waist_x = bx0 + quarterWaist + 20;
  const b_side_waist_y = by0 + backLenMm;
  const b_center_waist_y = by0 + backLenMm;

  // Back Dart
  const b_dart_x = bx0 + 90;
  const b_dart_y_top = by0 + armholeDepth - 40;
  const b_dart_w = 24;

  const backCutPath = `
    M ${sa + 10} ${by0 + 20}
    Q ${sa + 25} ${by0 + 5} ${b_neck_x} ${b_neck_y}
    L ${b_shoulder_x} ${b_shoulder_y}
    C ${b_shoulder_x - 5} ${b_shoulder_y + 50}, ${b_armhole_x - 20} ${b_armhole_y - 30}, ${b_armhole_x} ${b_armhole_y}
    L ${b_side_waist_x} ${b_side_waist_y}
    L ${b_dart_x + b_dart_w / 2} ${b_side_waist_y}
    L ${b_dart_x} ${b_dart_y_top}
    L ${b_dart_x - b_dart_w / 2} ${b_side_waist_y}
    L ${sa + 10} ${b_center_waist_y}
    Z
  `.trim();

  const b_w = Math.max(b_armhole_x, b_side_waist_x) + sa + 35;
  const b_h = b_center_waist_y + sa + 35;

  const backPiece: PatternPiece = {
    id: "bodice-back",
    name: "كورساج / بلوزة - الخلف (قص قطعتين)",
    cutCount: 2,
    widthMm: b_w,
    heightMm: b_h,
    cutOutline: backCutPath,
    grainline: {
      start: { x: bx0 + 40, y: by0 + 40 },
      end: { x: bx0 + 40, y: b_center_waist_y - 40 },
    },
    labels: [
      { text: "الخلف - خط السحاب (CB Zipper Line)", x: sa + 12, y: by0 + 100, rotation: 90 },
      { text: "الخلف (قص 2 متقابلين)", x: bx0 + 50, y: by0 + 160 },
    ],
  };

  const totalWidth = f_w + b_w + 140;
  const totalHeight = Math.max(f_h, b_h) + 140;

  return {
    id: `bodice-${Date.now()}`,
    title: `بترون الكورساج الأساسي (${neckline === "v_neck" ? "ياقة V" : neckline === "square" ? "ياقة مربعة" : neckline === "sweetheart" ? "ياقة قلب" : neckline === "boat" ? "ياقة قارب" : "ياقة مستديرة"})`,
    garmentType: "bodice-block",
    totalWidthMm: totalWidth,
    totalHeightMm: totalHeight,
    pieces: [frontPiece, backPiece],
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      bust: input.bustCm,
      waist: input.waistCm,
      length: input.backLengthCm,
      unit: "سم",
    },
  };
}
