"use client";

import React from "react";
import Link from "next/link";
import type { ClientWithMeasurements } from "../types";
import { formatMeasurement } from "@/shared/utils/unitConversion";
import { Scissors, User, Phone, ArrowLeft } from "lucide-react";

export interface ClientCardProps {
  client: ClientWithMeasurements;
}

export function ClientCard({ client }: ClientCardProps) {
  const latestM = client.measurements[0];

  return (
    <div className="bg-white rounded-2xl border-2 border-stone-200 p-5 shadow-sm hover:border-teal-600 transition-all text-right flex flex-col justify-between group">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between mb-3 border-b border-stone-100 pb-3">
          <Link
            href={`/clients/${client.id}`}
            className="p-2 text-stone-400 hover:text-teal-800 hover:bg-teal-50 rounded-xl transition-colors"
            title="عرض وتعديل التفاصيل"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-3">
            <div>
              <h4 className="font-bold text-stone-900 text-lg group-hover:text-teal-800 transition-colors">
                {client.name}
              </h4>
              {client.phone && (
                <p className="flex items-center gap-1 text-xs text-stone-500 mt-0.5 justify-end">
                  <span>{client.phone}</span>
                  <Phone className="w-3.5 h-3.5" />
                </p>
              )}
            </div>
            <div className="w-11 h-11 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-base shrink-0">
              <User className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Measurement Grid Preview */}
        {latestM ? (
          <div className="grid grid-cols-3 gap-2 bg-stone-50 p-3 rounded-xl border border-stone-200/60 mb-4 text-center">
            <div className="p-1">
              <span className="block text-[11px] text-stone-500 font-medium">الصدر</span>
              <span className="font-bold font-mono text-sm text-stone-800">
                {formatMeasurement(latestM.bust)}
              </span>
            </div>
            <div className="p-1 border-x border-stone-200">
              <span className="block text-[11px] text-stone-500 font-medium">الخصر</span>
              <span className="font-bold font-mono text-sm text-stone-800">
                {formatMeasurement(latestM.waist)}
              </span>
            </div>
            <div className="p-1">
              <span className="block text-[11px] text-stone-500 font-medium">الأرداف</span>
              <span className="font-bold font-mono text-sm text-stone-800">
                {formatMeasurement(latestM.hips)}
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-stone-50 p-3 rounded-xl border border-stone-200/60 mb-4 text-center text-xs text-stone-500">
            لم يتم تسجيل قياسات لهذه الزبونة بعد
          </div>
        )}

        {client.notes && (
          <p className="text-xs text-stone-600 line-clamp-2 mb-4 bg-amber-50/60 p-2.5 rounded-lg border border-amber-100">
            {client.notes}
          </p>
        )}
      </div>

      {/* Action CTA */}
      <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
        <Link
          href={`/studio?clientId=${client.id}`}
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-sm font-bold shadow-sm transition-all"
        >
          <Scissors className="w-4 h-4" />
          <span>توليد بترون</span>
        </Link>
        <Link
          href={`/clients/${client.id}`}
          className="py-2.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-sm font-semibold transition-all"
        >
          تعديل القياسات
        </Link>
      </div>
    </div>
  );
}
