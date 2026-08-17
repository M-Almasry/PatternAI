import type { PatternDraft, PatternPiece, SleeveVariant } from "../types";
import { cmToMm } from "@/shared/utils/unitConversion";

export interface SleevePatternInput {
  armCircumferenceCm: number; // محيط دوران العضلة / الذراع
  sleeveLengthCm: number;      // طول الكم (قصير، 3/4، طويل)
  wristCircumferenceCm?: number; // محيط المعصم
  bustCm?: number;             // لحساب ارتفاع قبة الكم بدقة
  sleeveVariant?: SleeveVariant;
  easeAllowanceCm?: number;
  seamAllowanceMm?: number;
}

export function generateBasicSleevePattern(input: SleevePatternInput): PatternDraft {
  const bicepMm = cmToMm(input.armCircumferenceCm || 30);
  const variant = input.sleeveVariant || "straight";
  let lengthMm = cmToMm(input.sleeveLengthCm || 58);
  if (variant === "cap") {
    lengthMm = 110; // 11cm for cap sleeve
  }

  const wristMm = cmToMm(input.wristCircumferenceCm || 22);
  const bustMm = cmToMm(input.bustCm || 92);
  const easeMm = cmToMm(input.easeAllowanceCm ?? 4.0);
  const sa = input.seamAllowanceMm ?? 15;

  // Cap Height
  const capHeight = variant === "cap" ? bustMm / 10 + 10 : bustMm / 10 + 25;
  const halfBicep = (bicepMm + easeMm) / 2;

  let halfWrist: number;
  if (variant === "bishop") {
    halfWrist = halfBicep * 1.6; // generous billowed volume at wrist for gathering
  } else if (variant === "flutter") {
    halfWrist = halfBicep * 1.8; // flared wavy hem
  } else {
    halfWrist = (wristMm + easeMm * 0.5) / 2;
  }

  const pieceWidth = Math.max(halfBicep, halfWrist) * 2 + sa * 2 + 50;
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
  let sleeveCutPath: string;

  if (variant === "flutter") {
    // Flutter sleeve with curved flouncy hem
    sleeveCutPath = `
      M ${xCenter} ${yCapTop}
      C ${xCenter + halfBicep * 0.5} ${yCapTop - 5}, ${xRightBicep - 10} ${yBicepLine - 30}, ${xRightBicep} ${yBicepLine}
      L ${xRightWrist} ${yWrist}
      Q ${xCenter} ${yWrist + 35} ${xLeftWrist} ${yWrist}
      L ${xLeftBicep} ${yBicepLine}
      C ${xLeftBicep + 10} ${yBicepLine - 35}, ${xCenter - halfBicep * 0.5} ${yCapTop - 5}, ${xCenter} ${yCapTop}
      Z
    `.trim();
  } else if (variant === "bishop") {
    // Bishop sleeve with curved billow
    sleeveCutPath = `
      M ${xCenter} ${yCapTop}
      C ${xCenter + halfBicep * 0.45} ${yCapTop - 5}, ${xRightBicep - 15} ${yBicepLine - 35}, ${xRightBicep} ${yBicepLine}
      C ${xRightBicep + 20} ${(yBicepLine + yWrist) / 2}, ${xRightWrist + 15} ${yWrist - 40}, ${xRightWrist} ${yWrist}
      Q ${xCenter} ${yWrist + 25} ${xLeftWrist} ${yWrist}
      C ${xLeftWrist - 15} ${yWrist - 40}, ${xLeftBicep - 20} ${(yBicepLine + yWrist) / 2}, ${xLeftBicep} ${yBicepLine}
      C ${xLeftBicep + 15} ${yBicepLine - 40}, ${xCenter - halfBicep * 0.45} ${yCapTop - 8}, ${xCenter} ${yCapTop}
      Z
    `.trim();
  } else {
    // Standard / Fitted / Cap
    sleeveCutPath = `
      M ${xCenter} ${yCapTop}
      C ${xCenter + halfBicep * 0.45} ${yCapTop - 5}, ${xRightBicep - 15} ${yBicepLine - 35}, ${xRightBicep} ${yBicepLine}
      L ${xRightWrist} ${yWrist}
      Q ${xCenter} ${yWrist + 10} ${xLeftWrist} ${yWrist}
      L ${xLeftBicep} ${yBicepLine}
      C ${xLeftBicep + 15} ${yBicepLine - 40}, ${xCenter - halfBicep * 0.45} ${yCapTop - 8}, ${xCenter} ${yCapTop}
      Z
    `.trim();
  }

  const sleeveName =
    variant === "bishop"
      ? "بترون كم منفوخ بأسورة (Bishop Sleeve) - قص 2 متقابلين"
      : variant === "flutter"
      ? "بترون كم كشكش متموج (Flutter Sleeve) - قص 2"
      : variant === "cap"
      ? "بترون كم قصير جداً (Cap Sleeve) - قص 2"
      : "بترون الكم الأساسي الكلاسيكي (قص قطعتين متقابلتين - يمين ويسار)";

  const sleevePiece: PatternPiece = {
    id: "sleeve-piece",
    name: sleeveName,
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
      { text: `نوع الكم: ${variant} | طول: ${input.sleeveLengthCm || 58} سم | ذراع: ${input.armCircumferenceCm} سم`, x: xCenter, y: yCapTop + 140 },
      { text: "الأمام (Front Notch)", x: xLeftBicep + 45, y: yBicepLine - 10, fontSize: 10 },
      { text: "الخلف (Back)", x: xRightBicep - 45, y: yBicepLine - 10, fontSize: 10 },
      { text: "هامش خياطة 1.5 سم متضمن", x: xCenter, y: yCapTop + 170, fontSize: 11 },
    ],
    notches: [
      { x: xLeftBicep + 25, y: yBicepLine - 20 },
      { x: xRightBicep - 25, y: yBicepLine - 22 },
    ],
  };

  const pieces: PatternPiece[] = [sleevePiece];

  // If bishop sleeve, add separate wrist cuff piece
  if (variant === "bishop") {
    const cuffLen = wristMm + sa * 2 + 30; // 3cm button extension
    const cuffH = 65; // 3.5cm cuff
    const cx = sa + 20;
    const cy = sa + 20;

    const cuffPiece: PatternPiece = {
      id: "bishop-cuff",
      name: "أسورة الكم المنفوخ (قص قطعتين + فازلين مقوى)",
      cutCount: 2,
      widthMm: cuffLen + sa * 2 + 30,
      heightMm: cuffH + sa * 2 + 30,
      cutOutline: `M ${cx} ${cy} L ${cx + cuffLen} ${cy} L ${cx + cuffLen} ${cy + cuffH} L ${cx} ${cy + cuffH} Z`,
      grainline: {
        start: { x: cx + 25, y: cy + cuffH / 2 },
        end: { x: cx + cuffLen - 25, y: cy + cuffH / 2 },
      },
      labels: [
        { text: `أسورة الكم (${Math.round(wristMm / 10)} سم + زر)`, x: cx + 30, y: cy + 30 },
      ],
    };
    pieces.push(cuffPiece);
  }

  const totalWidth = pieceWidth + (pieces.length > 1 && pieces[1] ? pieces[1].widthMm + 60 : 100);
  const totalHeight = pieceHeight + 140;

  return {
    id: `sleeve-${Date.now()}`,
    title: `بترون الكم (${variant === "bishop" ? "بيشوب منفوخ" : variant === "flutter" ? "كشكش متموج" : variant === "cap" ? "كم كاب قصير" : "أساسي"})`,
    garmentType: "basic-sleeve",
    totalWidthMm: totalWidth,
    totalHeightMm: totalHeight,
    pieces,
    seamAllowanceMm: sa,
    createdDate: new Date().toLocaleDateString("ar-SA"),
    measurementsSummary: {
      bust: input.bustCm,
      length: input.sleeveLengthCm,
      unit: "سم",
    },
  };
}
