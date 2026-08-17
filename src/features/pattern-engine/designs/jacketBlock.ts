import type { PatternDraft, PatternPiece } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export interface JacketPatternInput {
  bustCm: number;
  waistCm: number;
  hipsCm?: number;
  backLengthCm: number;
  jacketLengthCm?: number; // Total length from neck to jacket hem (~65-75cm)
  shoulderWidthCm: number;
  lapelWidthCm?: number;   // Lapel roll width (~7-9cm)
  buttonCount?: number;    // 1 or 2 buttons
  easeAllowanceCm?: number;// Generous ease for lining & layering (~8-10cm)
  seamAllowanceMm?: number;
}

export function generateJacketBlockPattern(input: JacketPatternInput): PatternDraft {
  const bustMm = cmToMm(input.bustCm);
  const waistMm = cmToMm(input.waistCm);
  const hipsMm = cmToMm(input.hipsCm || input.waistCm * 1.35);
  const backLenMm = cmToMm(input.backLengthCm || 41);
  const totalLenMm = cmToMm(input.jacketLengthCm || 70);
  const shoulderMm = cmToMm(input.shoulderWidthCm || 40);
  const lapelMm = cmToMm(input.lapelWidthCm || 8);
  // Jackets need generous ease for lining and movement (8.0 to 10.0 cm)
  const easeMm = cmToMm(input.easeAllowanceCm ?? 8.0);
  const sa = input.seamAllowanceMm ?? 15;

  const quarterBust = (bustMm + easeMm) / 4;
  const quarterWaist = (waistMm + easeMm * 0.5) / 4;
  const quarterHips = (hipsMm + easeMm * 0.6) / 4;
  const halfShoulder = shoulderMm / 2 + 10; // Extra 1cm for shoulder pads
  const armholeDepth = bustMm / 10 + 135; // Deeper armhole for jacket sleeves
  const overlapPlacket = 25; // 2.5cm button overlap extension

  // --- 1. FRONT JACKET PIECE (مع طية الياقة والمرد) ---
  const fx0 = sa + 25;
  const fy0 = sa + 30;

  const f_neck_x = fx0 + 75;
  const f_neck_y = fy0 - 10;
  const f_lapel_notch_x = fx0 + 75 + lapelMm;
  const f_lapel_notch_y = fy0 + 80;
  const f_break_point_y = fy0 + backLenMm * 0.7; // Button point

  const f_shoulder_x = fx0 + halfShoulder + 10;
  const f_shoulder_y = fy0 + 15;
  const f_armhole_x = fx0 + quarterBust + 15;
  const f_armhole_y = fy0 + armholeDepth;
  const f_waist_x = fx0 + quarterWaist + 25;
  const f_waist_y = fy0 + backLenMm;
  const f_hem_x = fx0 + quarterHips + 20;
  const f_hem_y = fy0 + totalLenMm;

  // Front Cut Path
  const frontCutPath = `
    M ${fx0} ${f_break_point_y}
    L ${f_lapel_notch_x} ${f_lapel_notch_y}
    L ${f_neck_x} ${f_neck_y}
    L ${f_shoulder_x} ${f_shoulder_y}
    C ${f_shoulder_x - 10} ${f_shoulder_y + 60}, ${f_armhole_x - 30} ${f_armhole_y - 20}, ${f_armhole_x} ${f_armhole_y}
    Q ${f_waist_x + 5} ${(f_armhole_y + f_waist_y) / 2} ${f_waist_x} ${f_waist_y}
    L ${f_hem_x} ${f_hem_y}
    L ${fx0 - overlapPlacket} ${f_hem_y}
    L ${fx0 - overlapPlacket} ${f_break_point_y}
    Z
  `.trim();

  // Front Waist Dart (Princess-style or tailored welt pocket line)
  const f_dart_x = fx0 + quarterWaist * 0.65;
  const f_dart_y_top = fy0 + armholeDepth - 10;
  const f_dart_y_bottom = f_waist_y + 120;
  const f_dart_w = 22;

  const frontDartPath = `
    M ${f_dart_x - f_dart_w / 2} ${f_waist_y}
    L ${f_dart_x} ${f_dart_y_top}
    L ${f_dart_x + f_dart_w / 2} ${f_waist_y}
    L ${f_dart_x} ${f_dart_y_bottom}
    Z
  `.trim();

  const f_w = Math.max(f_hem_x, f_armhole_x) + sa + 50;
  const f_h = f_hem_y + sa + 40;

  const frontPiece: PatternPiece = {
    id: "jacket-front",
    name: "جاكيت / بليزر - الأمام (قص قطعتين متقابلتين مع الياقة والمرد)",
    cutCount: 2,
    widthMm: f_w,
    heightMm: f_h,
    cutOutline: frontCutPath,
    darts: [frontDartPath],
    grainline: {
      start: { x: fx0 + 45, y: fy0 + 60 },
      end: { x: fx0 + 45, y: f_hem_y - 80 },
    },
    labels: [
      { text: "خط كسر الياقة ومرد الأزرار (Lapel Break Line)", x: fx0 - 5, y: fy0 + 140, rotation: 90 },
      { text: `جاكيت وبليزر مفصل | صدر: ${input.bustCm} | خصر: ${input.waistCm}`, x: fx0 + 60, y: fy0 + 240 },
      { text: "قص قطعتين قماش أساسي + قطعتين بطانة وفازلين", x: fx0 + 60, y: fy0 + 275, fontSize: 11 },
    ],
  };

  // --- 2. BACK JACKET PIECE (مع خياطة الظهر المجسمة) ---
  const bx0 = sa + 30;
  const by0 = sa + 30;

  const b_neck_x = bx0 + 75;
  const b_neck_y = by0 - 5;
  const b_shoulder_x = bx0 + halfShoulder + 10;
  const b_shoulder_y = by0 + 18;
  const b_armhole_x = bx0 + quarterBust + 10;
  const b_armhole_y = by0 + armholeDepth - 5;
  const b_waist_x = bx0 + quarterWaist + 20;
  const b_waist_y = by0 + backLenMm;
  const b_hem_x = bx0 + quarterHips + 15;
  const b_hem_y = by0 + totalLenMm;

  // Tailored Center Back Curve (انحناء منتصف الظهر)
  const backCutPath = `
    M ${bx0 - 15} ${by0 + 20}
    Q ${bx0} ${by0 + 5} ${b_neck_x} ${b_neck_y}
    L ${b_shoulder_x} ${b_shoulder_y}
    C ${b_shoulder_x - 5} ${b_shoulder_y + 55}, ${b_armhole_x - 20} ${b_armhole_y - 25}, ${b_armhole_x} ${b_armhole_y}
    Q ${b_waist_x + 5} ${(b_armhole_y + b_waist_y) / 2} ${b_waist_x} ${b_waist_y}
    L ${b_hem_x} ${b_hem_y}
    L ${bx0 - 15} ${b_hem_y}
    Q ${bx0 - 5} ${b_waist_y} ${bx0 - 15} ${by0 + 20}
    Z
  `.trim();

  const b_dart_x = bx0 + quarterWaist * 0.55;
  const b_dart_y_top = by0 + armholeDepth - 25;
  const b_dart_y_bottom = b_waist_y + 130;
  const b_dart_w = 24;

  const backDartPath = `
    M ${b_dart_x - b_dart_w / 2} ${b_waist_y}
    L ${b_dart_x} ${b_dart_y_top}
    L ${b_dart_x + b_dart_w / 2} ${b_waist_y}
    L ${b_dart_x} ${b_dart_y_bottom}
    Z
  `.trim();

  const b_w = Math.max(b_hem_x, b_armhole_x) + sa + 50;
  const b_h = b_hem_y + sa + 40;

  const backPiece: PatternPiece = {
    id: "jacket-back",
    name: "جاكيت / بليزر - الخلف (قص قطعتين متقابلتين مع انحناء الظهر والفتحة)",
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
      { text: "الخلف - خط منتصف الظهر المجسم (CB Seam)", x: bx0 - 5, y: by0 + 140, rotation: 90 },
      { text: "الخلف (قص قطعتين أساسي + قطعتين بطانة)", x: bx0 + 60, y: by0 + 240 },
      { text: "فتحة مشي خلفية كلاسيكية (Vent) متضمنة بالأسفل", x: bx0 + 60, y: by0 + 275, fontSize: 11 },
    ],
  };

  // --- 3. JACKET COLLAR PIECE (ياقة البليزر العلوية والسفلية) ---
  const collarLengthMm = (bustMm / 10 + 60) * 2; // Total neckline curve
  const collarHeightMm = 85; // Stand + fall width

  const colX = sa + 20;
  const colY = sa + 20;
  const collarPath = `
    M ${colX} ${colY + 15}
    Q ${colX + collarLengthMm / 2} ${colY} ${colX + collarLengthMm} ${colY + 15}
    L ${colX + collarLengthMm + 10} ${colY + collarHeightMm}
    L ${colX - 10} ${colY + collarHeightMm}
    Z
  `.trim();

  const collarPiece: PatternPiece = {
    id: "jacket-collar",
    name: "ياقة الجاكيت الكلاسيكية (قص قطعتين: ياقة علوية + ياقة سفلية مقلوبة)",
    cutCount: 2,
    widthMm: collarLengthMm + sa * 2 + 40,
    heightMm: collarHeightMm + sa * 2 + 40,
    cutOutline: collarPath,
    grainline: {
      start: { x: colX + collarLengthMm / 2, y: colY + 15 },
      end: { x: colX + collarLengthMm / 2, y: colY + collarHeightMm - 10 },
    },
    labels: [
      { text: "ياقة بليزر (قص 2 + فازلين مقوى)", x: colX + 40, y: colY + 45 },
      { text: "الجهة السفلية تقص بورب (Bias) لمرونة اللف والقلب", x: colX + 40, y: colY + 65, fontSize: 10 },
    ],
  };

  const totalWidth = f_w + b_w + collarPiece.widthMm + 180;
  const totalHeight = Math.max(f_h, b_h) + 140;

  return {
    id: `jacket-${Date.now()}`,
    title: "بترون الجاكيت والبليزر الكلاسيكي (Tailored Jacket Block)",
    garmentType: "jacket-block",
    totalWidthMm: totalWidth,
    totalHeightMm: totalHeight,
    pieces: [frontPiece, backPiece, collarPiece],
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      bust: input.bustCm,
      waist: input.waistCm,
      hips: input.hipsCm || Math.round(input.waistCm * 1.35),
      length: input.jacketLengthCm || 70,
      unit: "سم",
    },
  };
}
