import { NextRequest, NextResponse } from "next/server";
import { getClients, createClientWithMeasurements } from "@/features/clients/services/clientService";
import { createClientWithMeasurementsSchema } from "@/features/clients/schemas/measurementSchemas";
import { handleApiError } from "@/shared/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const clients = await getClients(search);
    return NextResponse.json({ success: true, data: clients });
  } catch (error) {
    const err = handleApiError(error);
    return NextResponse.json({ success: false, error: err.error }, { status: err.status });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createClientWithMeasurementsSchema.parse(body);
    const client = await createClientWithMeasurements(validated);
    return NextResponse.json({ success: true, data: client }, { status: 201 });
  } catch (error) {
    const err = handleApiError(error);
    return NextResponse.json({ success: false, error: err.error }, { status: err.status });
  }
}
