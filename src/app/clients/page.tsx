import React from "react";
import { getClients } from "@/features/clients/services/clientService";
import { ClientList } from "@/features/clients/components/ClientList";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const clients = await getClients();

  return (
    <div className="space-y-6 text-right">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-stone-200 pb-4">
        <p className="text-xs sm:text-sm text-stone-500">
          إجمالي الزبونات: <span className="font-bold text-teal-800">{clients.length}</span>
        </p>
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-black text-stone-900">سجل الزبائن والقياسات</h1>
            <p className="text-xs text-stone-500">
              إدارة بيانات الزبائن، حفظ القياسات وتعديلها بسهولة
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Client List */}
      <ClientList initialClients={clients} />
    </div>
  );
}
