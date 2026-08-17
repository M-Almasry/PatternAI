export type GarmentCategory = "skirt" | "dress" | "bodice_top";

export type GarmentNeckline =
  | "round"
  | "v_neck"
  | "boat"
  | "square"
  | "sweetheart"
  | "high_collar"
  | "shirt_collar"
  | "off_shoulder";

export type GarmentSleeve =
  | "sleeveless"
  | "cap"
  | "short"
  | "elbow"
  | "three_quarter"
  | "long";

export type GarmentSilhouette =
  | "fitted"
  | "a_line"
  | "straight"
  | "flared"
  | "oversized";

export type GarmentWaistline =
  | "natural"
  | "high_waist"
  | "empire"
  | "drop_waist";

export type GarmentSkirtLength =
  | "mini"
  | "above_knee"
  | "knee"
  | "midi"
  | "maxi";

export type GarmentClosure =
  | "back_zipper"
  | "side_zipper"
  | "front_buttons"
  | "wrap"
  | "pullover";

export interface ExtractedGarmentFeatures {
  garmentCategory: GarmentCategory;
  neckline: GarmentNeckline;
  sleeveLength: GarmentSleeve;
  silhouette: GarmentSilhouette;
  waistline: GarmentWaistline;
  skirtLength: GarmentSkirtLength;
  closureType: GarmentClosure;
  estimatedEaseCm: number;
  tailorNotesAr: string;
  confidence: {
    garmentCategory: number;
    neckline: number;
    sleeveLength: number;
    silhouette: number;
    waistline: number;
    skirtLength: number;
  };
}

export interface AiAnalysisResult {
  features: ExtractedGarmentFeatures;
  rawJson?: string;
  sourceImageUrl?: string;
  modelUsed: string;
  isMockDemo?: boolean;
  designId?: string;
}
