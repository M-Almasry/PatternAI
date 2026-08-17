import React from "react";
import { notFound } from "next/navigation";
import { getClientById } from "@/features/clients/services/clientService";
import { formatMeasurement } from "@/shared/utils/unitConversion";
import Link from "next/link";
import { Scissors, Phone, User } from "lucide-react";
import { Button } from "@/shared/components/Button";

export const dynamic = "force-dynamic";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = await getClientById(id);

  if (!client) {
    notFound();
  }

  const latestM = client.measurements[0];

  return (
    <div className="space-y-8 text-right">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div className="flex items-center gap-3">
          <Link href={`/studio?clientId=${client.id}`}>
            <Button
              variant="amber"
              size="lg"
              leftIcon={<Scissors className="w-5 h-5" />}
            >
              توليد بترون لهذه الزبونة
            </Button>
          </Link>
          <Link href="/clients">
            <Button variant="outline" size="md">
              الرجوع للزبائن
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-black text-stone-900">{client.name}</h1>
            {client.phone && (
              <p className="flex items-center gap-1.5 text-xs text-stone-500 mt-1 justify-end">
                <span>{client.phone}</span>
                <Phone className="w-3.5 h-3.5" />
              </p>
            )}
          </div>
          <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xl">
            <User className="w-7 h-7" />
          </div>
        </div>
      </div>

      {/* Main Measurements Overview */}
      {latestM ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Torso */}
          <div className="bg-white p-6 rounded-3xl border-2 border-stone-200 shadow-sm space-y-4">
            <h3 className="font-bold text-stone-900 text-lg border-b border-stone-100 pb-2">
              القياسات الأساسية للجذع
            </h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between py-1.5 border-b border-stone-50">
                <span className="font-mono font-bold text-stone-900">{formatMeasurement(latestM.bust)}</span>
                <span className="text-stone-500">محيط الصدر:</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-stone-50">
                <span className="font-mono font-bold text-stone-900">{formatMeasurement(latestM.waist)}</span>
                <span className="text-stone-500">محيط الخصر:</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-stone-50">
                <span className="font-mono font-bold text-stone-900">{formatMeasurement(latestM.hips)}</span>
                <span className="text-stone-500">محيط الأرداف / الورك:</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-stone-50">
                <span className="font-mono font-bold text-stone-900">{formatMeasurement(latestM.shoulderWidth)}</span>
                <span className="text-stone-500">عرض الكتفين:</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-stone-50">
                <span className="font-mono font-bold text-stone-900">{formatMeasurement(latestM.backLength)}</span>
                <span className="text-stone-500">طول الظهر:</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="font-mono font-bold text-stone-900">{formatMeasurement(latestM.frontWaistLength)}</span>
                <span className="text-stone-500">طول الصدر للأمام:</span>
              </div>
            </div>
          </div>

          {/* Card 2: Sleeves & Lengths */}
          <div className="bg-white p-6 rounded-3xl border-2 border-stone-200 shadow-sm space-y-4">
            <h3 className="font-bold text-stone-900 text-lg border-b border-stone-100 pb-2">
              الأكمام والأطوال
            </h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between py-1.5 border-b border-stone-50">
                <span className="font-mono font-bold text-stone-900">{formatMeasurement(latestM.sleeveLength)}</span>
                <span className="text-stone-500">طول الكم:</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-stone-50">
                <span className="font-mono font-bold text-stone-900">{formatMeasurement(latestM.armCircumference)}</span>
                <span className="text-stone-500">محيط دوران الذراع:</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-stone-50">
                <span className="font-mono font-bold text-stone-900">{formatMeasurement(latestM.wristCircumference)}</span>
                <span className="text-stone-500">محيط المعصم:</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-stone-50">
                <span className="font-mono font-bold text-stone-900">{formatMeasurement(latestM.skirtLength)}</span>
                <span className="text-stone-500">طول التنورة:</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="font-mono font-bold text-stone-900">{formatMeasurement(latestM.dressLength)}</span>
                <span className="text-stone-500">طول الفستان:</span>
              </div>
            </div>
          </div>

          {/* Card 3: Fabric & Notes */}
          <div className="bg-white p-6 rounded-3xl border-2 border-stone-200 shadow-sm space-y-4">
            <h3 className="font-bold text-stone-900 text-lg border-b border-stone-100 pb-2">
              التفضيلات والملاحظات
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-xs text-stone-500 block mb-1">نوع القماش المفضل:</span>
                <span className="font-bold text-stone-900 bg-stone-100 px-3 py-1.5 rounded-xl inline-block">
                  {latestM.fabricType === "stretch" ? "قماش مطاطي (Stretch)" : "قماش عادي منسوج (Woven)"}
                </span>
              </div>

              <div>
                <span className="text-xs text-stone-500 block mb-1">نسبة التوسيع الهندسي (Ease):</span>
                <span className="font-bold text-stone-900 font-mono">
                  {latestM.easeAllowance} سم
                </span>
              </div>

              {client.notes && (
                <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs leading-relaxed">
                  <strong>ملاحظات:</strong> {client.notes}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 bg-white rounded-3xl border text-center text-stone-500">
          لم تسجل أي قياسات بعد لهذه الزبونة.
        </div>
      )}
    </div>
  );
}
