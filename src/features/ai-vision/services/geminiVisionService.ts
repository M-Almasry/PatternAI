import { GoogleGenerativeAI } from "@google/generative-ai";
import { getGarmentAnalysisSystemPrompt } from "../prompts/geminiVisionPrompts";
import { extractedGarmentFeaturesSchema } from "../schemas/visionOutputSchema";
import type { AiAnalysisResult, ExtractedGarmentFeatures } from "../types";
import { prisma } from "@/shared/lib/prisma";

// Map of model aliases to environment variables and exact requested Gemini models
const MODEL_MAP: Record<string, { envKey: string; defaultName: string }> = {
  // 1. Simple (Everyday Fast Extraction) -> Gemini 3.5 Flash Lite
  simple: {
    envKey: "GEMINI_SIMPLE_MODEL",
    defaultName: "gemini-3.5-flash-lite",
  },
  "gemini-3.5-flash-lite": {
    envKey: "GEMINI_SIMPLE_MODEL",
    defaultName: "gemini-3.5-flash-lite",
  },

  // 2. Complex (Deep Tailoring & Haute-Couture Architecture) -> Gemini 3.7 Flash
  complex: {
    envKey: "GEMINI_COMPLEX_MODEL",
    defaultName: "gemini-3.7-flash",
  },
  "gemini-3.7-flash": {
    envKey: "GEMINI_COMPLEX_MODEL",
    defaultName: "gemini-3.7-flash",
  },

  // 3. Ultra-Lite (Super fast / lightweight) -> Gemini 3.1 Flash Lite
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
  // Clean "models/" prefix if present
  return raw.startsWith("models/") ? raw.substring(7) : raw;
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

export async function analyzeGarmentImage(
  imageBase64: string,
  mimeType = "image/jpeg",
  options: AnalyzeGarmentOptions = {}
): Promise<AiAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  const rawBase64 = imageBase64.includes(",") ? imageBase64.split(",")[1] || "" : imageBase64;
  const targetModel = getResolvedModelName(options.model || "simple");

  console.log(`🤖 [PatternAI-Gemini] Calling Model: "${targetModel}"`);

  if (!apiKey || apiKey.trim() === "") {
    throw new Error(
      "مفتاح GEMINI_API_KEY غير موجود في ملف .env. يرجى إضافة المفتاح لتفعيل الذكاء الاصطناعي الحي."
    );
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

    const result = await model.generateContent([
      {
        inlineData: {
          data: rawBase64,
          mimeType,
        },
      },
      {
        text: "Analyze this garment image and extract the precise tailoring pattern features, silhouettes, ease allowances, and Arabic tailor notes according to the schema.",
      },
    ]);

    const responseText = result.response.text();
    const parsedJson = JSON.parse(responseText);
    const validatedFeatures: ExtractedGarmentFeatures = extractedGarmentFeaturesSchema.parse(parsedJson);

    // Save design analysis record into Prisma SQLite database
    let savedDesignId: string | undefined = undefined;
    try {
      const designRecord = await prisma.design.create({
        data: {
          clientId: options.clientId || null,
          name: `موديل ${validatedFeatures.garmentCategory === "dress" ? "فستان" : validatedFeatures.garmentCategory === "skirt" ? "تنورة" : "بلوزة"} - ${new Date().toLocaleDateString("ar-SA")}`,
          sourceImageUrl: imageBase64.startsWith("data:") ? imageBase64.substring(0, 200) + "...[base64]" : imageBase64,
          aiAnalysisJson: responseText,
          patternDesignName: validatedFeatures.garmentCategory === "dress" ? "a-line-dress" : validatedFeatures.garmentCategory === "bodice_top" ? "bodice-block" : "basic-skirt",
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
