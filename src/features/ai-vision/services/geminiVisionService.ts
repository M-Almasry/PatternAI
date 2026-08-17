import { GoogleGenerativeAI } from "@google/generative-ai";
import { getGarmentAnalysisSystemPrompt } from "../prompts/geminiVisionPrompts";
import { extractedGarmentFeaturesSchema } from "../schemas/visionOutputSchema";
import type { AiAnalysisResult, ExtractedGarmentFeatures } from "../types";
import { prisma } from "@/shared/lib/prisma";

// Map of model aliases to environment variables and exact requested Gemini models
const MODEL_MAP: Record<string, { envKey: string; defaultName: string }> = {
  simple: {
    envKey: "GEMINI_SIMPLE_MODEL",
    defaultName: "gemini-3.5-flash-lite",
  },
  "gemini-3.5-flash-lite": {
    envKey: "GEMINI_SIMPLE_MODEL",
    defaultName: "gemini-3.5-flash-lite",
  },
  complex: {
    envKey: "GEMINI_COMPLEX_MODEL",
    defaultName: "gemini-3.7-flash",
  },
  "gemini-3.7-flash": {
    envKey: "GEMINI_COMPLEX_MODEL",
    defaultName: "gemini-3.7-flash",
  },
  lite: {
    envKey: "GEMINI_LITE_MODEL",
    defaultName: "gemini-3.1-flash-lite",
  },
  "ultra-light": {
    envKey: "GEMINI_LITE_MODEL",
    defaultName: "gemini-3.1-flash-lite",
  },
  "gemini-3.1-flash-lite": {
    envKey: "GEMINI_LITE_MODEL",
    defaultName: "gemini-3.1-flash-lite",
  },
};

export function getResolvedModelName(modelKey = "simple"): string {
  const fallback = { envKey: "GEMINI_SIMPLE_MODEL", defaultName: "gemini-3.5-flash-lite" };
  const mapped = MODEL_MAP[modelKey] ?? fallback;
  const raw = (process.env[mapped.envKey] || mapped.defaultName) as string;
  return raw.startsWith("models/") ? raw.substring(7) : raw;
}

export interface GarmentImageInput {
  base64: string;
  mimeType?: string;
  role?: "front" | "back" | "detail" | string;
}

export interface AnalyzeGarmentOptions {
  model?: "simple" | "complex" | "lite" | string;
  clientId?: string;
  customerContext?: {
    name?: string;
    bust?: number;
    waist?: number;
    hips?: number;
    fabricType?: string;
  };
  userInstructions?: string;
}

export async function analyzeGarmentImages(
  images: GarmentImageInput[] | string,
  options: AnalyzeGarmentOptions = {}
): Promise<AiAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  const targetModel = getResolvedModelName(options.model || "simple");

  console.log(`🤖 [PatternAI-Gemini] Calling Vision Model: "${targetModel}"`);

  if (!apiKey || apiKey.trim() === "") {
    throw new Error(
      "مفتاح GEMINI_API_KEY غير موجود في ملف .env. يرجى إضافة المفتاح لتفعيل الذكاء الاصطناعي الحي."
    );
  }

  // Normalize images to array of inline data
  const normalizedImages: GarmentImageInput[] = Array.isArray(images)
    ? images
    : [{ base64: images, mimeType: "image/jpeg", role: "front" }];

  if (normalizedImages.length === 0) {
    throw new Error("يرجى تزويد صورة واحدة على الأقل لتحليل الموديل.");
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const systemPrompt = getGarmentAnalysisSystemPrompt(
      options.customerContext,
      options.userInstructions
    );

    const model = genAI.getGenerativeModel({
      model: targetModel,
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.15,
      },
      systemInstruction: systemPrompt,
    });

    // Construct multi-modal parts
    const contentParts = normalizedImages.map((img) => {
      const rawBase64 = img.base64.includes(",") ? img.base64.split(",")[1] || "" : img.base64;
      return {
        inlineData: {
          data: rawBase64,
          mimeType: img.mimeType || "image/jpeg",
        },
      };
    });

    const userPrompt = `Analyze the provided ${normalizedImages.length} garment image(s) (including front, back, and fabric details where available) and extract the exact tailoring pattern features, silhouette geometry, ease allowances, and Arabic tailor notes according to the JSON schema.`;

    const result = await model.generateContent([...contentParts, { text: userPrompt }]);
    const responseText = result.response.text();
    const parsedJson = JSON.parse(responseText);
    const validatedFeatures: ExtractedGarmentFeatures = extractedGarmentFeaturesSchema.parse(parsedJson);

    // Primary image for thumbnail storage
    const primaryImg = normalizedImages[0]?.base64 || "";
    const storedThumb = primaryImg.startsWith("data:")
      ? primaryImg.substring(0, 300) + "...[multi-view]"
      : primaryImg;

    // Save design analysis record into Prisma SQLite database
    let savedDesignId: string | undefined = undefined;
    try {
      const designRecord = await prisma.design.create({
        data: {
          clientId: options.clientId || null,
          name: `موديل ${validatedFeatures.garmentCategory === "dress" ? "فستان" : validatedFeatures.garmentCategory === "skirt" ? "تنورة" : "بلوزة"} - ${new Date().toLocaleDateString("ar-SA")}`,
          sourceImageUrl: storedThumb,
          aiAnalysisJson: responseText,
          patternDesignName:
            validatedFeatures.garmentCategory === "dress"
              ? "a-line-dress"
              : validatedFeatures.garmentCategory === "bodice_top"
              ? "bodice-block"
              : "basic-skirt",
          status: "reviewed",
        },
      });
      savedDesignId = designRecord.id;
      console.log(`✅ [PatternAI-DB] Successfully saved AI Design to database with ID: ${designRecord.id}`);
    } catch (dbErr) {
      console.warn("⚠️ Could not log design to Prisma DB (non-fatal):", dbErr);
    }

    return {
      features: validatedFeatures,
      rawJson: responseText,
      sourceImageUrl: normalizedImages[0]?.base64,
      modelUsed: targetModel,
      isMockDemo: false,
      designId: savedDesignId,
    };
  } catch (error) {
    console.error("❌ Gemini Vision API Error:", error);
    throw new Error(
      error instanceof Error
        ? `خطأ أثناء استدعاء Gemini (${targetModel}): ${error.message}`
        : "فشل استخراج بيانات الموديل من الصورة"
    );
  }
}

// Backward compatibility alias
export const analyzeGarmentImage = (
  imageBase64: string,
  mimeType = "image/jpeg",
  options: AnalyzeGarmentOptions = {}
) => analyzeGarmentImages([{ base64: imageBase64, mimeType }], options);
