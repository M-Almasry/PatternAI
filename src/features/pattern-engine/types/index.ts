export type GarmentType =
  | "basic-skirt"
  | "bodice-block"
  | "a-line-dress"
  | "basic-sleeve"
  | "womens-trouser"
  | "abaya-kaftan"
  | "fitted-dress"
  | "mermaid-dress"
  | "empire-dress"
  | "circle-skirt"
  | "jacket-block";

export type NecklineVariant =
  | "round"
  | "v_neck"
  | "boat"
  | "square"
  | "sweetheart"
  | "high_collar"
  | "shirt_collar"
  | "off_shoulder"
  | "straight"
  | "strapless"
  | "cowl"
  | "halter"
  | "scoop";

export type SleeveVariant =
  | "straight"
  | "bishop"
  | "flutter"
  | "cap"
  | "raglan"
  | "elbow"
  | "three_quarter"
  | "long";

export interface PatternAnnotation {
  id: string;
  xMm: number;
  yMm: number;
  text: string;
  fontSize?: number; // e.g. 11, 15, 20
  fontWeight?: "normal" | "bold" | "black";
  color?: "dark" | "teal" | "amber" | "rose" | "stone" | "blue";
  pieceId?: string;
  createdAt?: string;
}

export interface PatternPoint {
  x: number; // in mm
  y: number; // in mm
}

export interface PatternPath {
  id: string;
  d: string; // SVG path data
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  fill?: string;
  className?: string;
}

export interface PatternPiece {
  id: string;
  name: string; // e.g. "الأمام على مثني (Front on Fold)", "الخلف (Back Piece)"
  cutCount: number; // e.g. 1 on fold, or 2 mirrored
  widthMm: number;
  heightMm: number;
  cutOutline: string; // SVG path data for outer cut line
  seamOutline?: string; // SVG path data for 1.5cm seam line
  darts?: string[]; // SVG paths for darts
  grainline?: { start: PatternPoint; end: PatternPoint };
  labels?: Array<{ text: string; x: number; y: number; fontSize?: number; rotation?: number }>;
  notches?: PatternPoint[];
}

export interface PatternDraft {
  id: string;
  title: string;
  garmentType: GarmentType;
  totalWidthMm: number;
  totalHeightMm: number;
  pieces: PatternPiece[];
  seamAllowanceMm: number;
  createdDate: string;
  measurementsSummary: {
    bust?: number;
    waist?: number;
    hips?: number;
    length?: number;
    unit: string;
  };
  annotations?: PatternAnnotation[];
}

export interface SvgLayerVisibility {
  cutLines: boolean;
  seamAllowance: boolean;
  grainline: boolean;
  darts: boolean;
  labels: boolean;
  dimensions?: boolean;
  grid: boolean;
  calibrationBox: boolean;
  annotations?: boolean;
}

export type PaperSize = "A4" | "A3" | "A0" | "Letter";

export interface TilingGrid {
  paperSize: PaperSize;
  pageWidthMm: number;
  pageHeightMm: number;
  printableWidthMm: number;
  printableHeightMm: number;
  marginMm: number;
  columns: number;
  rows: number;
  totalPages: number;
}

export interface PdfExportOptions {
  paperSize: PaperSize;
  seamAllowanceMm: number;
  includeCalibrationBox: boolean;
  includeAlignmentMarks: boolean;
  marginMm: number;
  selectedPieceIds?: string[];
}

