import type { PatternDraft, PatternPiece, NecklineVariant } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export interface EmpireDressPatternInput {
  bustCm: number;
  underBustCm?: number; // محيط تحت الصدر (Underbust)
  waistCm: number;
  hipsCm: number;
  dressLengthCm: number;
  shoulderWidthCm?: number;
  empireHeightCm?: number; // ارتفاع قصة الإمبير من الكتف لتحت الصدر (~32-36cm)
  skirtGatherRatio?: number; // نسبة الكشكشة/الكلوش (1.2 to 1.6)
  necklineVariant?: NecklineVariant;
  easeAllowanceCm?: number;
  seamAllowanceMm?: number;
}

export function generateEmpireDressPattern(input: EmpireDressPatternInput): PatternDraft {
  const bustMm = cmToMm(input.bustCm);
  const underBustMm = cmToMm(input.underBustCm || input.bustCm * 0.85);
  const hipsMm = cmToMm(input.hipsCm);
  const totalLenMm = cmToMm(input.dressLengthCm || 120);
  const shoulderMm = cmToMm(input.shoulderWidthCm || 40);
  const empireHeightMm = cmToMm(input.empireHeightCm || 34); // ~34cm from neck/shoulder to underbust seam
  const gatherRatio = input.skirtGatherRatio || 1.35;
  const easeMm = cmToMm(input.easeAllowanceCm ?? 4.0);
  const sa = input.seamAllowanceMm ?? 15;
  const neckline = input.necklineVariant || "sweetheart";

  const quarterBust = (bustMm + easeMm) / 4;
  const quarterUnderbust = (underBustMm + easeMm * 0.5) / 4;
  const halfShoulder = shoulderMm / 2;
  const armholeDepth = bustMm / 10 + 115;
  const skirtLengthMm = Math.max(300, totalLenMm - empireHeightMm);
  const quarterHips = (hipsMm + easeMm) / 4;
  const skirtBottomWidth = quarterHips * gatherRatio;

  // --- 1. UPPER FRONT EMPIRE BODICE ---
  const fx0 = sa + 20;
  const fy0 = sa + 30;

  let f_neck_x = fx0 + 68;
  let f_neck_y = fy0 - 15;
  let f_neck_center_y = fy0 + 80;

  if (neckline === "v_neck") {
    f_neck_center_y = fy0 + 115;
  } else if (neckline === "sweetheart") {
    f_neck_center_y = fy0 + 100;
  } else if (neckline === "square") {
    f_neck_center_y = fy0 + 90;
    f_neck_x = fx0 + 85;
  }

  const f_shoulder_x = fx0 + halfShoulder;
  const f_shoulder_y = fy0 + 10;
  const f_armhole_x = fx0 + quarterBust;
  const f_armhole_y = fy0 + armholeDepth;
  const f_underbust_x = fx0 + quarterUnderbust + 10;
  const f_underbust_y = fy0 + empireHeightMm;

  const frontBodicePath = `
    M ${fx0} ${f_neck_center_y}
    ${
      neckline === "sweetheart"
        ? `C ${fx0 + 35} ${f_neck_center_y - 20}, ${f_neck_x - 15} ${f_neck_y + 20}, ${f_neck_x} ${f_neck_y}`
        : neckline === "v_neck"
        ? `L ${f_neck_x} ${f_neck_y}`
        : `Q ${fx0 + 30} ${f_neck_center_y - 10} ${f_neck_x} ${f_neck_y}`
    }
    L ${f_shoulder_x} ${f_shoulder_y}
    C ${f_shoulder_x - 10} ${f_shoulder_y + 50}, ${f_armhole_x - 25} ${f_armhole_y - 20}, ${f_armhole_x} ${f_armhole_y}
    L ${f_underbust_x} ${f_underbust_y}
    L ${fx0} ${f_underbust_y + 15}
    Z
  `.trim();

  const f_bodice_w = f_armhole_x + sa + 35;
  const f_bodice_h = f_underbust_y + sa + 35;

  const frontBodicePiece: PatternPiece = {
    id: "empire-bodice-front",
    name: "فستان إمبير - صدرية الأمام (قص 1 على ثنية القماش)",
    cutCount: 1,
    widthMm: f_bodice_w,
    heightMm: f_bodice_h,
    cutOutline: frontBodicePath,
    grainline: {
      start: { x: fx0 + 35, y: fy0 + 50 },
      end: { x: fx0 + 35, y: f_underbust_y - 20 },
    },
    labels: [
      { text: "الأمام - خط المنتصف على مثني (CF Fold)", x: fx0 + 15, y: fy0 + 80, rotation: 90 },
      { text: `صدرية إمبير علوية | صدر: ${input.bustCm} سم`, x: fx0 + 45, y: fy0 + 130 },
      { text: "خط خياطة تحت الصدر (Underbust Seam)", x: fx0 + 45, y: f_underbust_y - 10, fontSize: 10 },
    ],
  };

  // --- 2. UPPER BACK EMPIRE BODICE ---
  const bx0 = sa + 25;
  const by0 = sa + 30;

  const b_neck_x = bx0 + 68;
  const b_neck_y = by0 - 5;
  const b_shoulder_x = bx0 + halfShoulder;
  const b_shoulder_y = by0 + 18;
  const b_armhole_x = bx0 + quarterBust - 8;
  const b_armhole_y = by0 + armholeDepth - 10;
  const b_underbust_x = bx0 + quarterUnderbust + 10;
  const b_underbust_y = by0 + empireHeightMm;

  const backBodicePath = `
    M ${sa + 10} ${by0 + 20}
    Q ${sa + 25} ${by0 + 5} ${b_neck_x} ${b_neck_y}
    L ${b_shoulder_x} ${b_shoulder_y}
    C ${b_shoulder_x - 5} ${b_shoulder_y + 45}, ${b_armhole_x - 20} ${b_armhole_y - 20}, ${b_armhole_x} ${b_armhole_y}
    L ${b_underbust_x} ${b_underbust_y}
    L ${sa + 10} ${b_underbust_y}
    Z
  `.trim();

  const b_bodice_w = b_armhole_x + sa + 35;
  const b_bodice_h = b_underbust_y + sa + 35;

  const backBodicePiece: PatternPiece = {
    id: "empire-bodice-back",
    name: "فستان إمبير - صدرية الخلف (قص قطعتين للسحاب)",
    cutCount: 2,
    widthMm: b_bodice_w,
    heightMm: b_bodice_h,
    cutOutline: backBodicePath,
    grainline: {
      start: { x: bx0 + 35, y: by0 + 50 },
      end: { x: bx0 + 35, y: b_underbust_y - 20 },
    },
    labels: [
      { text: "الخلف - خط السحاب (CB Zipper)", x: sa + 12, y: by0 + 80, rotation: 90 },
      { text: "صدرية الخلف (قص 2 متقابلين)", x: bx0 + 45, y: by0 + 130 },
    ],
  };

  // --- 3. LOWER EMPIRE SKIRT PIECE (Front on Fold / Back on Fold or Zipper) ---
  const sx0 = sa + 20;
  const sy0 = sa + 25;
  const s_top_w = quarterUnderbust * 1.15; // with light gather allowance
  const s_hem_w = skirtBottomWidth;
  const s_hem_y = sy0 + skirtLengthMm;

  const skirtCutPath = `
    M ${sx0} ${sy0}
    L ${sx0 + s_top_w} ${sy0}
    L ${sx0 + s_hem_w} ${s_hem_y}
    Q ${(sx0 * 2 + s_hem_w) / 2} ${s_hem_y + 15} ${sx0} ${s_hem_y}
    Z
  `.trim();

  const skirt_w = sx0 + s_hem_w + sa + 40;
  const skirt_h = s_hem_y + sa + 40;

  const lowerSkirtPiece: PatternPiece = {
    id: "empire-skirt-lower",
    name: "فستان إمبير - تنورة منسدلة واسعة (قص 2: أمام وخلف)",
    cutCount: 2,
    widthMm: skirt_w,
    heightMm: skirt_h,
    cutOutline: skirtCutPath,
    grainline: {
      start: { x: sx0 + 40, y: sy0 + 40 },
      end: { x: sx0 + 40, y: s_hem_y - 60 },
    },
    labels: [
      { text: "خط المنتصف على مثني (Fold Line)", x: sx0 + 15, y: sy0 + 120, rotation: 90 },
      { text: `تنورة إمبير المنسدلة | طول التنورة: ${Math.round(skirtLengthMm / 10)} سم`, x: sx0 + 50, y: sy0 + 180 },
      { text: "تجمع وتكشكش لتطابق محيط تحت الصدر للصدرية", x: sx0 + 50, y: sy0 + 215, fontSize: 11 },
    ],
  };

  const totalWidth = f_bodice_w + b_bodice_w + skirt_w + 160;
  const totalHeight = Math.max(skirt_h, f_bodice_h) + 140;

  return {
    id: `empire-${Date.now()}`,
    title: "بترون فستان إمبير الإغريقي (Empire Waist Dress)",
    garmentType: "empire-dress",
    totalWidthMm: totalWidth,
    totalHeightMm: totalHeight,
    pieces: [frontBodicePiece, backBodicePiece, lowerSkirtPiece],
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      bust: input.bustCm,
      waist: input.waistCm,
      hips: input.hipsCm,
      length: input.dressLengthCm || 120,
      unit: "سم",
    },
  };
}
