import { NextRequest, NextResponse } from "next/server";
import { analyzeGarmentImage } from "@/features/ai-vision/services/geminiVisionService";
import { handleApiError } from "@/shared/lib/errors";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageBase64, mimeType, model } = body;

    if (!imageBase64) {
      return NextResponse.json(
        { success: false, error: "صورة الموديل مطلوبة للتحليل" },
        { status: 400 }
      );
    }

    const result = await analyzeGarmentImage(
      imageBase64,
      mimeType || "image/jpeg",
      model || "gemini-2.0-flash"
    );

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    const err = handleApiError(error);
    return NextResponse.json({ success: false, error: err.error }, { status: err.status });
  }
}
