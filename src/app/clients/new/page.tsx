"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MeasurementForm } from "@/features/clients/components/MeasurementForm";
import type { MeasurementFormData } from "@/features/clients/types";
import { useToast } from "@/shared/components/Toast";
import { ArrowRight, UserPlus } from "lucide-react";
import Link from "next/link";

export default function NewClientPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { success, error } = useToast();

  const handleCreateClient = async (data: MeasurementFormData) => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          phone: data.phone || null,
          notes: data.notes || null,
          measurements: {
            unit: data.unit,
            bust: data.bust,
            waist: data.waist,
            hips: data.hips,
            shoulderWidth: data.shoulderWidth,
            neckCircumference: data.neckCircumference || null,
            frontWaistLength: data.frontWaistLength || null,
            backLength: data.backLength || null,
            bustHeight: data.bustHeight || null,
            bustDistance: data.bustDistance || null,
            sleeveLength: data.sleeveLength || null,
            armCircumference: data.armCircumference || null,
            wristCircumference: data.wristCircumference || null,
            skirtLength: data.skirtLength || null,
            dressLength: data.dressLength || null,
            thighCircumference: data.thighCircumference || null,
            fabricType: data.fabricType,
            easeAllowance: data.easeAllowance,
            notes: data.notes || null,
          },
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "فشل حفظ الزبونة والقياسات");
      }

      success(`تم تسجيل ${data.name} بنجاح! جاري الانتقال لتوليد البترون...`);
      router.push(`/studio?clientId=${json.data.id}`);
    } catch (e) {
      console.error(e);
      error(e instanceof Error ? e.message : "حدث خطأ غير متوقع أثناء الحفظ");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-right">
      {/* Top Breadcrumb Header */}
      <div className="flex items-center justify-between border-b border-stone-200 pb-4">
        <Link
          href="/clients"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-stone-600 hover:text-teal-800 transition-colors"
        >
          <span>الرجوع لسجل الزبائن</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-black text-stone-900">إضافة زبونة وقياسات جديدة</h1>
            <p className="text-xs text-stone-500">
              استعيني بالمخطط البصري لمعرفة مكان أخذ كل قياس بدقة
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
            <UserPlus className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Full Measurement Form */}
      <MeasurementForm
        onSubmit={handleCreateClient}
        isLoading={isLoading}
        submitLabel="حفظ بيانات الزبونة والانتقال لاستوديو البترون"
      />
    </div>
  );
}
