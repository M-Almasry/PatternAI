import { GoogleGenerativeAI } from "@google/generative-ai";
import { GEMINI_TAILOR_SYSTEM_INSTRUCTION } from "../prompts/geminiVisionPrompts";
import { extractedGarmentFeaturesSchema } from "../schemas/visionOutputSchema";
import type { AiAnalysisResult, ExtractedGarmentFeatures } from "../types";

export async function analyzeGarmentImage(
  imageBase64: string,
  mimeType = "image/jpeg",
  modelName = "gemini-2.0-flash"
): Promise<AiAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;

  // Clean base64 prefix if present (e.g. data:image/jpeg;base64,...)
  const rawBase64 = imageBase64.includes(",") ? imageBase64.split(",")[1] || "" : imageBase64;

  if (!apiKey || apiKey.trim() === "") {
    // Intelligent offline demo fallback if API key is not yet configured
    const mockFeatures: ExtractedGarmentFeatures = {
      garmentCategory: "dress",
      neckline: "v_neck",
      sleeveLength: "three_quarter",
      silhouette: "a_line",
      waistline: "natural",
      skirtLength: "midi",
      closureType: "back_zipper",
      estimatedEaseCm: 4.0,
      tailorNotesAr:
        "الموديل يحتوي على قصة فستان A-Line ناعمة بياقة V-Neck مع أكمام ثلاثة أرباع وسحاب خلفي مخفي. يوصى بإضافة بنس عند الخصر لضبط التجسيم مع هامش خياطة 1.5 سم.",
      confidence: {
        garmentCategory: 0.96,
        neckline: 0.94,
        sleeveLength: 0.92,
        silhouette: 0.95,
        waistline: 0.97,
        skirtLength: 0.91,
      },
    };

    return {
      features: mockFeatures,
      rawJson: JSON.stringify(mockFeatures, null, 2),
      modelUsed: "Demo Mode (Mock Tailor Engine - اضف GEMINI_API_KEY للاتصال الحي)",
      isMockDemo: true,
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
      systemInstruction: GEMINI_TAILOR_SYSTEM_INSTRUCTION,
    });

    const result = await model.generateContent([
      {
        inlineData: {
          data: rawBase64,
          mimeType,
        },
      },
      {
        text: "Analyze this garment image and extract the exact architectural sewing pattern attributes adhering strictly to the JSON schema.",
      },
    ]);

    const responseText = result.response.text();
    const parsedJson = JSON.parse(responseText);
    const validatedFeatures = extractedGarmentFeaturesSchema.parse(parsedJson);

    return {
      features: validatedFeatures,
      rawJson: responseText,
      modelUsed: modelName,
      isMockDemo: false,
    };
  } catch (error) {
    console.error("Gemini Vision Analysis Error:", error);
    throw new Error(
      error instanceof Error
        ? `خطأ أثناء تحليل الصورة عبر Gemini: ${error.message}`
        : "فشل استخراج خصائص الموديل من الصورة"
    );
  }
}
