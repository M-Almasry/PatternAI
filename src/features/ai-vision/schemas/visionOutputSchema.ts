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
  "straight",
  "strapless",
  "cowl",
  "halter",
  "scoop",
]);

export const garmentSleeveEnum = z.enum([
  "sleeveless",
  "cap",
  "short",
  "elbow",
  "three_quarter",
  "long",
  "flutter",
  "bishop",
]);

export const garmentSilhouetteEnum = z.enum([
  "fitted",
  "a_line",
  "straight",
  "flared",
  "oversized",
  "mermaid",
  "empire",
]);

export const garmentWaistlineEnum = z.enum([
  "natural",
  "high_waist",
  "empire",
  "drop_waist",
  "none",
]);

export const garmentSkirtLengthEnum = z.enum([
  "mini",
  "above_knee",
  "knee",
  "midi",
  "maxi",
  "floor",
]);

export const garmentClosureEnum = z.enum([
  "back_zipper",
  "side_zipper",
  "front_buttons",
  "wrap",
  "pullover",
  "corset",
]);

// Normalization Helper to map slight variations gracefully
function normalizeEnumField<T extends string>(val: unknown, allowed: string[], fallback: T): T {
  if (typeof val !== "string") return fallback;
  const clean = val.toLowerCase().trim().replace(/[-\s]/g, "_");
  if (allowed.includes(clean)) return clean as T;

  // Partial match fallback
  const found = allowed.find((item) => clean.includes(item) || item.includes(clean));
  return (found as T) || fallback;
}

export const extractedGarmentFeaturesSchema = z.object({
  garmentCategory: z.preprocess(
    (val) => normalizeEnumField(val, ["skirt", "dress", "bodice_top"], "dress"),
    garmentCategoryEnum
  ),
  neckline: z.preprocess(
    (val) =>
      normalizeEnumField(
        val,
        [
          "round",
          "v_neck",
          "boat",
          "square",
          "sweetheart",
          "high_collar",
          "shirt_collar",
          "off_shoulder",
          "straight",
          "strapless",
          "cowl",
          "halter",
          "scoop",
        ],
        "round"
      ),
    garmentNecklineEnum
  ),
  sleeveLength: z.preprocess(
    (val) =>
      normalizeEnumField(
        val,
        ["sleeveless", "cap", "short", "elbow", "three_quarter", "long", "flutter", "bishop"],
        "short"
      ),
    garmentSleeveEnum
  ),
  silhouette: z.preprocess(
    (val) =>
      normalizeEnumField(
        val,
        ["fitted", "a_line", "straight", "flared", "oversized", "mermaid", "empire"],
        "a_line"
      ),
    garmentSilhouetteEnum
  ),
  waistline: z.preprocess(
    (val) =>
      normalizeEnumField(
        val,
        ["natural", "high_waist", "empire", "drop_waist", "none"],
        "natural"
      ),
    garmentWaistlineEnum
  ),
  skirtLength: z.preprocess(
    (val) =>
      normalizeEnumField(
        val,
        ["mini", "above_knee", "knee", "midi", "maxi", "floor"],
        "midi"
      ),
    garmentSkirtLengthEnum
  ),
  closureType: z.preprocess(
    (val) =>
      normalizeEnumField(
        val,
        ["back_zipper", "side_zipper", "front_buttons", "wrap", "pullover", "corset"],
        "back_zipper"
      ),
    garmentClosureEnum
  ),
  estimatedEaseCm: z.preprocess((val) => (typeof val === "number" ? val : 4.0), z.number().default(4.0)),
  tailorNotesAr: z.preprocess(
    (val) => (typeof val === "string" ? val : "تم استخراج تفاصيل الموديل بنجاح."),
    z.string()
  ),
  confidence: z
    .object({
      garmentCategory: z.number().default(0.9),
      neckline: z.number().default(0.9),
      sleeveLength: z.number().default(0.9),
      silhouette: z.number().default(0.9),
      waistline: z.number().default(0.9),
      skirtLength: z.number().default(0.9),
    })
    .default({
      garmentCategory: 0.9,
      neckline: 0.9,
      sleeveLength: 0.9,
      silhouette: 0.9,
      waistline: 0.9,
      skirtLength: 0.9,
    }),
});
