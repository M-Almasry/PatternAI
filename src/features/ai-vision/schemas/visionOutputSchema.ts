import { z } from "zod";

export const garmentCategoryEnum = z.enum(["skirt", "dress", "bodice_top"]);
export const garmentNecklineEnum = z.enum([
  "round",
  "v_neck",
  "boat",
  "square",
  "sweetheart",
  "high_collar",
  "shirt_collar",
  "off_shoulder",
]);
export const garmentSleeveEnum = z.enum([
  "sleeveless",
  "cap",
  "short",
  "elbow",
  "three_quarter",
  "long",
]);
export const garmentSilhouetteEnum = z.enum([
  "fitted",
  "a_line",
  "straight",
  "flared",
  "oversized",
]);
export const garmentWaistlineEnum = z.enum([
  "natural",
  "high_waist",
  "empire",
  "drop_waist",
]);
export const garmentSkirtLengthEnum = z.enum([
  "mini",
  "above_knee",
  "knee",
  "midi",
  "maxi",
]);
export const garmentClosureEnum = z.enum([
  "back_zipper",
  "side_zipper",
  "front_buttons",
  "wrap",
  "pullover",
]);

export const extractedGarmentFeaturesSchema = z.object({
  garmentCategory: garmentCategoryEnum,
  neckline: garmentNecklineEnum,
  sleeveLength: garmentSleeveEnum,
  silhouette: garmentSilhouetteEnum,
  waistline: garmentWaistlineEnum,
  skirtLength: garmentSkirtLengthEnum,
  closureType: garmentClosureEnum,
  estimatedEaseCm: z.number().default(4.0),
  tailorNotesAr: z.string(),
  confidence: z.object({
    garmentCategory: z.number().min(0).max(1),
    neckline: z.number().min(0).max(1),
    sleeveLength: z.number().min(0).max(1),
    silhouette: z.number().min(0).max(1),
    waistline: z.number().min(0).max(1),
    skirtLength: z.number().min(0).max(1),
  }),
});
