export type GarmentCategory = "skirt" | "dress" | "bodice_top";

export type GarmentNeckline =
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

export type GarmentSleeve =
  | "sleeveless"
  | "cap"
  | "short"
  | "elbow"
  | "three_quarter"
  | "long"
  | "flutter"
  | "bishop";

export type GarmentSilhouette =
  | "fitted"
  | "a_line"
  | "straight"
  | "flared"
  | "oversized"
  | "mermaid"
  | "empire";

export type GarmentWaistline =
  | "natural"
  | "high_waist"
  | "empire"
  | "drop_waist"
  | "none";

export type GarmentSkirtLength =
  | "mini"
  | "above_knee"
  | "knee"
  | "midi"
  | "maxi"
  | "floor";

export type GarmentClosure =
  | "back_zipper"
  | "side_zipper"
  | "front_buttons"
  | "wrap"
  | "pullover"
  | "corset";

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
