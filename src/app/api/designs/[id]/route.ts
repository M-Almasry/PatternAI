import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/shared/lib/prisma";
import { handleApiError } from "@/shared/lib/errors";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const design = await prisma.design.findUnique({
      where: { id },
      include: {
        client: {
          include: {
            measurements: {
              orderBy: { createdAt: "desc" },
              take: 1,
            },
          },
        },
        adjustments: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!design) {
      return NextResponse.json(
        { success: false, error: "التصميم غير موجود" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: design });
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
    await prisma.design.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "تم حذف التصميم بنجاح" });
  } catch (error) {
    const err = handleApiError(error);
    return NextResponse.json({ success: false, error: err.error }, { status: err.status });
  }
}
