import { prisma } from "@/shared/lib/prisma";
import type { AdjustmentLogItem } from "../types";

export async function logAdjustment(
  designId: string,
  fieldName: string,
  originalValue: string,
  adjustedValue: string,
  note?: string
) {
  return prisma.adjustmentLog.create({
    data: {
      designId,
      fieldName,
      originalValue,
      adjustedValue,
      note,
    },
  });
}

export async function getRecentAdjustments(limit = 10): Promise<AdjustmentLogItem[]> {
  return prisma.adjustmentLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
