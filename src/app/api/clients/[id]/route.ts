import { NextRequest, NextResponse } from "next/server";
import { getClientById, deleteClient } from "@/features/clients/services/clientService";
import { handleApiError } from "@/shared/lib/errors";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const client = await getClientById(id);
    if (!client) {
      return NextResponse.json({ success: false, error: "الزبونة غير موجودة" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: client });
  } catch (error) {
    const err = handleApiError(error);
    return NextResponse.json({ success: false, error: err.error }, { status: err.status });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteClient(id);
    return NextResponse.json({ success: true, message: "تم حذف الزبونة بنجاح" });
  } catch (error) {
    const err = handleApiError(error);
    return NextResponse.json({ success: false, error: err.error }, { status: err.status });
  }
}
