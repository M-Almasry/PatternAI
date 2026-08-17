import type { PatternDraft, PatternPiece } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export interface AbayaPatternInput {
  bustCm: number;          // محيط الصدر
  totalLengthCm: number;   // طول العباية من الكتف للأرض (مثال: 140-150 سم)
  sleeveLengthCm?: number; // طول الكم من الرقبة للرسغ (مثال: 68-72 سم)
  flareWidthCm?: number;   // اتساع كلوش الحاشية السفلية (مثال: 85-110 سم)
  isOpenFront?: boolean;   // عباية مفتوحة بأزرار/طق طق أو مسكرة
  easeAllowanceCm?: number;
  seamAllowanceMm?: number;
}

export function generateAbayaKaftanPattern(input: AbayaPatternInput): PatternDraft {
  const bustMm = cmToMm(input.bustCm || 96);
  const totalLenMm = cmToMm(input.totalLengthCm || 145);
  const sleeveLenMm = cmToMm(input.sleeveLengthCm || 70);
  const flareMm = cmToMm(input.flareWidthCm || 95);
  const easeMm = cmToMm(input.easeAllowanceCm ?? 12.0); // Generous modest ease
  const sa = input.seamAllowanceMm ?? 15;

  const quarterBust = (bustMm + easeMm) / 4;
  const cuffWidthMm = 170; // 17cm modest sleeve cuff opening

  // 1. FRONT ABAYA PIECE
  const fx0 = sa + 20;
  const fy0 = sa + 30;

  const f_neck_x = fx0 + 85;
  const f_neck_y = fy0 - 15;
  const f_cuff_x = fx0 + sleeveLenMm;
  const f_cuff_top_y = fy0 + 80;
  const f_cuff_bottom_y = f_cuff_top_y + cuffWidthMm;
  const f_underarm_x = fx0 + quarterBust + 60;
  const f_underarm_y = fy0 + 320;
  const f_hem_x = fx0 + flareMm;
  const f_hem_y = fy0 + totalLenMm;

  const frontCutPath = `
    M ${fx0} ${fy0 + 80}
    Q ${fx0 + 35} ${fy0 + 75} ${f_neck_x} ${f_neck_y}
    L ${f_cuff_x} ${f_cuff_top_y}
    L ${f_cuff_x} ${f_cuff_bottom_y}
    Q ${f_underarm_x + 50} ${f_underarm_y - 30} ${f_underarm_x} ${f_underarm_y}
    L ${f_hem_x} ${f_hem_y}
    Q ${(fx0 + f_hem_x) / 2} ${f_hem_y + 15} ${fx0} ${f_hem_y}
    Z
  `.trim();

  const f_w = Math.max(f_cuff_x, f_hem_x) + sa + 40;
  const f_h = f_hem_y + sa + 40;

  const frontPiece: PatternPiece = {
    id: "abaya-front",
    name: input.isOpenFront
      ? "عباية / قفطان - الأمام (قص قطعتين مفتوحتين مع سجاف السحاب/الأزرار)"
      : "عباية / قفطان - الأمام (قص 1 على ثنية القماش)",
    cutCount: input.isOpenFront ? 2 : 1,
    widthMm: f_w,
    heightMm: f_h,
    cutOutline: frontCutPath,
    grainline: {
      start: { x: fx0 + 50, y: fy0 + 60 },
      end: { x: fx0 + 50, y: f_hem_y - 80 },
    },
    labels: [
      {
        text: input.isOpenFront ? "الأمام - خط المرد المفتوح (CF Placket)" : "الأمام - خط المنتصف على ثنية القماش",
        x: fx0 + 15,
        y: fy0 + 160,
        rotation: 90,
      },
      { text: `عباية / قفطان كلاسيكي | طول: ${input.totalLengthCm} سم`, x: fx0 + 80, y: fy0 + 260 },
      { text: "أكمام كيمونو متصلة مع اتساع كلوش", x: fx0 + 80, y: fy0 + 290, fontSize: 11 },
    ],
  };

  // 2. BACK ABAYA PIECE
  const bx0 = sa + 20;
  const by0 = sa + 30;

  const b_neck_x = bx0 + 85;
  const b_neck_y = by0 - 5;
  const b_cuff_x = bx0 + sleeveLenMm;
  const b_cuff_top_y = by0 + 80;
  const b_cuff_bottom_y = b_cuff_top_y + cuffWidthMm;
  const b_underarm_x = bx0 + quarterBust + 60;
  const b_underarm_y = by0 + 320;
  const b_hem_x = bx0 + flareMm;
  const b_hem_y = by0 + totalLenMm;

  const backCutPath = `
    M ${bx0} ${by0 + 25}
    Q ${bx0 + 35} ${by0 + 15} ${b_neck_x} ${b_neck_y}
    L ${b_cuff_x} ${b_cuff_top_y}
    L ${b_cuff_x} ${b_cuff_bottom_y}
    Q ${b_underarm_x + 50} ${b_underarm_y - 30} ${b_underarm_x} ${b_underarm_y}
    L ${b_hem_x} ${b_hem_y}
    Q ${(bx0 + b_hem_x) / 2} ${b_hem_y + 15} ${bx0} ${b_hem_y}
    Z
  `.trim();

  const b_w = Math.max(b_cuff_x, b_hem_x) + sa + 40;
  const b_h = b_hem_y + sa + 40;

  const backPiece: PatternPiece = {
    id: "abaya-back",
    name: "عباية / قفطان - الخلف (قص 1 على ثنية القماش)",
    cutCount: 1,
    widthMm: b_w,
    heightMm: b_h,
    cutOutline: backCutPath,
    grainline: {
      start: { x: bx0 + 50, y: by0 + 60 },
      end: { x: bx0 + 50, y: b_hem_y - 80 },
    },
    labels: [
      { text: "الخلف - خط المنتصف على ثنية القماش (CB Fold)", x: bx0 + 15, y: by0 + 160, rotation: 90 },
      { text: "الخلف (قص 1 على مثني)", x: bx0 + 80, y: by0 + 260 },
    ],
  };

  const totalWidth = f_w + b_w + 140;
  const totalHeight = Math.max(f_h, b_h) + 140;

  return {
    id: `abaya-${Date.now()}`,
    title: "بترون العباية والقفطان الواسع (Abaya & Kaftan Block)",
    garmentType: "abaya-kaftan",
    totalWidthMm: totalWidth,
    totalHeightMm: totalHeight,
    pieces: [frontPiece, backPiece],
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      bust: input.bustCm,
      length: input.totalLengthCm || 145,
      unit: "سم",
    },
  };
}
