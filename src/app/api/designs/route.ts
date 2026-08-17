import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/shared/lib/prisma";
import { handleApiError } from "@/shared/lib/errors";

export async function GET() {
  try {
    const designs = await prisma.design.findMany({
      include: {
        client: true,
        adjustments: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, data: designs });
  } catch (error) {
    const err = handleApiError(error);
    return NextResponse.json({ success: false, error: err.error }, { status: err.status });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientId, name, patternDesignName, patternOptionsJson, sourceImageUrl } = body;

    const design = await prisma.design.create({
      data: {
        clientId: clientId || null,
        name: name || `بترون ${patternDesignName || "مخصص"}`,
        patternDesignName: patternDesignName || "basic-skirt",
        patternOptionsJson: typeof patternOptionsJson === "object" ? JSON.stringify(patternOptionsJson) : patternOptionsJson,
        sourceImageUrl: sourceImageUrl || null,
        status: "finalized",
      },
    });

    return NextResponse.json({ success: true, data: design }, { status: 201 });
  } catch (error) {
    const err = handleApiError(error);
    return NextResponse.json({ success: false, error: err.error }, { status: err.status });
  }
}
