import { NextRequest, NextResponse } from "next/server";
import { analyzeGarmentImages } from "@/features/ai-vision/services/geminiVisionService";
import { handleApiError } from "@/shared/lib/errors";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { images, imageBase64, mimeType, model, clientId, customerContext, userInstructions } = body;

    let targetImages = images;
    if (!targetImages && imageBase64) {
      targetImages = [{ base64: imageBase64, mimeType: mimeType || "image/jpeg", role: "front" }];
    }

    if (!targetImages || !Array.isArray(targetImages) || targetImages.length === 0) {
      return NextResponse.json(
        { success: false, error: "يرجى تزويد صورة واحدة على الأقل لتحليل الموديل" },
        { status: 400 }
      );
    }

    const result = await analyzeGarmentImages(
      targetImages,
      {
        model: model || "simple",
        clientId,
        customerContext,
        userInstructions,
      }
    );

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    const err = handleApiError(error);
    return NextResponse.json({ success: false, error: err.error }, { status: err.status });
  }
}
