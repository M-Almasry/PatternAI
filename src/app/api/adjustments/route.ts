import { NextRequest, NextResponse } from "next/server";
import { logAdjustment, getRecentAdjustments } from "@/features/adjustments/services/adjustmentsTracker";
import { handleApiError } from "@/shared/lib/errors";

export async function GET() {
  try {
    const logs = await getRecentAdjustments(20);
    return NextResponse.json({ success: true, data: logs });
  } catch (error) {
    const err = handleApiError(error);
    return NextResponse.json({ success: false, error: err.error }, { status: err.status });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { designId, fieldName, originalValue, adjustedValue, note } = body;

    if (!designId || !fieldName || originalValue === undefined || adjustedValue === undefined) {
      return NextResponse.json(
        { success: false, error: "بيانات التعديل غير مكتملة" },
        { status: 400 }
      );
    }

    const log = await logAdjustment(designId, fieldName, originalValue, adjustedValue, note);
    return NextResponse.json({ success: true, data: log }, { status: 201 });
  } catch (error) {
    const err = handleApiError(error);
    return NextResponse.json({ success: false, error: err.error }, { status: err.status });
  }
}
