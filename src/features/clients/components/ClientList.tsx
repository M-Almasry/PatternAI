"use client";

import React, { useState } from "react";
import type { ClientWithMeasurements } from "../types";
import { ClientCard } from "./ClientCard";
import { Input } from "@/shared/components/Input";
import { Search, UserPlus, Users } from "lucide-react";
import { Button } from "@/shared/components/Button";
import Link from "next/link";

export interface ClientListProps {
  initialClients: ClientWithMeasurements[];
}

export function ClientList({ initialClients }: ClientListProps) {
  const [search, setSearch] = useState("");

  const filtered = initialClients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone && c.phone.includes(search))
  );

  return (
    <div className="space-y-6">
      {/* Top Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border-2 border-stone-200 shadow-sm">
        <Link href="/clients/new">
          <Button
            variant="primary"
            size="lg"
            leftIcon={<UserPlus className="w-5 h-5" />}
            className="w-full sm:w-auto"
          >
            إضافة زبونة جديدة
          </Button>
        </Link>

        <div className="w-full sm:w-80">
          <Input
            placeholder="ابحثي بالاسم أو رقم الهاتف..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            rightIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Clients Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((client) => (
            <ClientCard key={client.id} client={client} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-white rounded-3xl border-2 border-dashed border-stone-300">
          <div className="w-16 h-16 rounded-2xl bg-stone-100 text-stone-500 flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-stone-900 mb-1">
            {search ? "لم يتم العثور على زبائن يطابقون البحث" : "لا يوجد زبائن مسجلين بعد"}
          </h3>
          <p className="text-sm text-stone-500 max-w-md mx-auto mb-6">
            {search
              ? "تأكدي من صحة الاسم أو رقم الهاتف المدخل"
              : "ابدأي بإضافة بيانات زبونتك الأولى وسجلي قياساتها بسهولة لتوليد بترونات فورية لها في أي وقت."}
          </p>
          <Link href="/clients/new">
            <Button variant="primary" leftIcon={<UserPlus className="w-4 h-4" />}>
              إضافة زبونة جديدة
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
