import type { PatternDraft, PatternPiece } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export interface RaglanSleevePatternInput {
  armCircumferenceCm: number;
  sleeveLengthCm: number;
  wristCircumferenceCm?: number;
  bustCm?: number;
  easeAllowanceCm?: number;
  seamAllowanceMm?: number;
}

export function generateRaglanSleevePattern(input: RaglanSleevePatternInput): PatternDraft {
  const bicepMm = cmToMm(input.armCircumferenceCm || 30);
  const lengthMm = cmToMm(input.sleeveLengthCm || 65); // Measured from neckline to wrist
  const wristMm = cmToMm(input.wristCircumferenceCm || 22);
  const easeMm = cmToMm(input.easeAllowanceCm ?? 5.0);
  const sa = input.seamAllowanceMm ?? 15;

  const halfBicep = (bicepMm + easeMm) / 2;
  const halfWrist = (wristMm + easeMm * 0.4) / 2;

  const pieceWidth = halfBicep * 2 + sa * 2 + 60;
  const pieceHeight = lengthMm + sa * 2 + 60;

  const xCenter = pieceWidth / 2;
  const yNeckTop = sa + 20;
  const yUnderarm = yNeckTop + 240; // Diagonal depth from neckline to underarm
  const yWrist = yNeckTop + lengthMm;

  const xLeftBicep = xCenter - halfBicep;
  const xRightBicep = xCenter + halfBicep;
  const xLeftWrist = xCenter - halfWrist;
  const xRightWrist = xCenter + halfWrist;
  const neckDartWidth = 22;

  // Front & Back Raglan Diagonal Lines meeting at collar point with center shoulder dart
  const raglanCutPath = `
    M ${xCenter - neckDartWidth / 2} ${yNeckTop}
    L ${xCenter} ${yNeckTop + 90}
    L ${xCenter + neckDartWidth / 2} ${yNeckTop}
    L ${xRightBicep} ${yUnderarm}
    L ${xRightWrist} ${yWrist}
    Q ${xCenter} ${yWrist + 12} ${xLeftWrist} ${yWrist}
    L ${xLeftBicep} ${yUnderarm}
    L ${xCenter - neckDartWidth / 2} ${yNeckTop}
    Z
  `.trim();

  const raglanPiece: PatternPiece = {
    id: "raglan-sleeve-piece",
    name: "بترون كم الراغلان الرياضي (Raglan Sleeve) - قص 2 متقابلين",
    cutCount: 2,
    widthMm: pieceWidth,
    heightMm: pieceHeight,
    cutOutline: raglanCutPath,
    grainline: {
      start: { x: xCenter, y: yNeckTop + 110 },
      end: { x: xCenter, y: yWrist - 30 },
    },
    labels: [
      { text: "خط منتصف كم الراغلان (Raglan Center Grainline)", x: xCenter + 8, y: yNeckTop + 160, rotation: 90 },
      { text: `كم راغلان متصل بالرقبة | طول: ${input.sleeveLengthCm || 65} سم`, x: xCenter, y: yNeckTop + 220 },
      { text: "الأمام (Front)", x: xLeftBicep + 40, y: yUnderarm - 15, fontSize: 10 },
      { text: "الخلف (Back)", x: xRightBicep - 40, y: yUnderarm - 15, fontSize: 10 },
    ],
    notches: [
      { x: xLeftBicep + 20, y: yUnderarm - 25 },
      { x: xRightBicep - 20, y: yUnderarm - 27 },
    ],
  };

  return {
    id: `raglan-${Date.now()}`,
    title: "بترون كم الراغلان (Raglan Sleeve Block)",
    garmentType: "basic-sleeve",
    totalWidthMm: pieceWidth + 100,
    totalHeightMm: pieceHeight + 140,
    pieces: [raglanPiece],
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      bust: input.bustCm,
      length: input.sleeveLengthCm,
      unit: "سم",
    },
  };
}
