import type { PatternDraft, PatternPiece } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export interface SleevePatternInput {
  armCircumferenceCm: number; // محيط دوران العضلة / الذراع
  sleeveLengthCm: number;      // طول الكم (قصير، 3/4، طويل)
  wristCircumferenceCm?: number; // محيط المعصم
  bustCm?: number;             // لحساب ارتفاع قبة الكم بدقة
  easeAllowanceCm?: number;
  seamAllowanceMm?: number;
}

export function generateBasicSleevePattern(input: SleevePatternInput): PatternDraft {
  const bicepMm = cmToMm(input.armCircumferenceCm || 30);
  const lengthMm = cmToMm(input.sleeveLengthCm || 58);
  const wristMm = cmToMm(input.wristCircumferenceCm || 22);
  const bustMm = cmToMm(input.bustCm || 92);
  const easeMm = cmToMm(input.easeAllowanceCm ?? 4.0);
  const sa = input.seamAllowanceMm ?? 15;

  // Key Sleeve Geometry:
  // Cap Height = Bust / 10 + 25 mm (~117 mm)
  const capHeight = bustMm / 10 + 25;
  const halfBicep = (bicepMm + easeMm) / 2;
  const halfWrist = (wristMm + easeMm * 0.5) / 2;

  const pieceWidth = halfBicep * 2 + sa * 2 + 50;
  const pieceHeight = lengthMm + sa * 2 + 50;

  const xCenter = pieceWidth / 2;
  const yCapTop = sa + 20;
  const yBicepLine = yCapTop + capHeight;
  const yWrist = yCapTop + lengthMm;

  const xLeftBicep = xCenter - halfBicep;
  const xRightBicep = xCenter + halfBicep;
  const xLeftWrist = xCenter - halfWrist;
  const xRightWrist = xCenter + halfWrist;

  // Anatomical S-Curve for Front and Back Sleeve Cap
  // Back cap curve has a higher, fuller curve; Front has a slightly deeper scoop
  const sleeveCutPath = `
    M ${xCenter} ${yCapTop}
    C ${xCenter + halfBicep * 0.45} ${yCapTop - 5}, ${xRightBicep - 15} ${yBicepLine - 35}, ${xRightBicep} ${yBicepLine}
    L ${xRightWrist} ${yWrist}
    Q ${xCenter} ${yWrist + 10} ${xLeftWrist} ${yWrist}
    L ${xLeftBicep} ${yBicepLine}
    C ${xLeftBicep + 15} ${yBicepLine - 40}, ${xCenter - halfBicep * 0.45} ${yCapTop - 8}, ${xCenter} ${yCapTop}
    Z
  `.trim();

  const sleevePiece: PatternPiece = {
    id: "sleeve-piece",
    name: "بترون الكم الأساسي (قص قطعتين متقابلتين - يمين ويسار)",
    cutCount: 2,
    widthMm: pieceWidth,
    heightMm: pieceHeight,
    cutOutline: sleeveCutPath,
    grainline: {
      start: { x: xCenter, y: yCapTop + 30 },
      end: { x: xCenter, y: yWrist - 30 },
    },
    labels: [
      { text: "خط منتصف الكم (Center Grainline)", x: xCenter + 8, y: yCapTop + 80, rotation: 90 },
      { text: `بترون كم أساسي | طول: ${input.sleeveLengthCm} سم | ذراع: ${input.armCircumferenceCm} سم`, x: xCenter, y: yCapTop + 140 },
      { text: "الأمام (Front Notch)", x: xLeftBicep + 45, y: yBicepLine - 10, fontSize: 10 },
      { text: "الخلف (Back)", x: xRightBicep - 45, y: yBicepLine - 10, fontSize: 10 },
      { text: "هامش خياطة 1.5 سم متضمن", x: xCenter, y: yCapTop + 170, fontSize: 11 },
    ],
    notches: [
      { x: xLeftBicep + 25, y: yBicepLine - 20 }, // Front single notch
      { x: xRightBicep - 25, y: yBicepLine - 22 }, // Back double notch
    ],
  };

  return {
    id: `sleeve-${Date.now()}`,
    title: "بترون الكم الأساسي (Sleeve Block)",
    garmentType: "basic-sleeve",
    totalWidthMm: pieceWidth + 100,
    totalHeightMm: pieceHeight + 140,
    pieces: [sleevePiece],
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      bust: input.bustCm,
      length: input.sleeveLengthCm,
      unit: "سم",
    },
  };
}
