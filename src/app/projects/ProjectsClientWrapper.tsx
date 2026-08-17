"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  FolderKanban,
  Sparkles,
  Scissors,
  Search,
  User,
  Calendar,
  ArrowUpRight,
  Trash2,
  Plus,
} from "lucide-react";
import { Button } from "@/shared/components/Button";
import { useToast } from "@/shared/components/Toast";
import { cn } from "@/shared/utils/cn";

export interface DesignWithRelations {
  id: string;
  clientId: string | null;
  name: string;
  sourceImageUrl: string | null;
  aiAnalysisJson: string | null;
  patternDesignName: string;
  patternOptionsJson: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  client: {
    id: string;
    name: string;
    measurements: Array<{
      bust: number;
      waist: number;
      hips: number;
    }>;
  } | null;
  adjustments: Array<{
    id: string;
    fieldName: string;
    originalValue: string;
    adjustedValue: string;
  }>;
}

export interface ProjectsClientWrapperProps {
  initialDesigns: DesignWithRelations[];
  clients: Array<{ id: string; name: string }>;
}

export default function ProjectsClientWrapper({
  initialDesigns,
  clients,
}: ProjectsClientWrapperProps) {
  const [designs, setDesigns] = useState<DesignWithRelations[]>(initialDesigns);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSource, setFilterSource] = useState<"all" | "ai" | "cad">("all");
  const [filterClientId, setFilterClientId] = useState<string>("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { success, error } = useToast();

  // Filtered designs
  const filteredDesigns = useMemo(() => {
    return designs.filter((d) => {
      // Source filter
      const isAi = !!d.aiAnalysisJson;
      if (filterSource === "ai" && !isAi) return false;
      if (filterSource === "cad" && isAi) return false;

      // Client filter
      if (filterClientId && d.clientId !== filterClientId) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = d.name.toLowerCase().includes(q);
        const clientMatch = d.client?.name.toLowerCase().includes(q);
        const typeMatch = d.patternDesignName.toLowerCase().includes(q);
        if (!nameMatch && !clientMatch && !typeMatch) return false;
      }

      return true;
    });
  }, [designs, filterSource, filterClientId, searchQuery]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`هل أنتِ متأكدة من حذف "${name}" نهائياً من سجل المشاريع؟`)) {
      return;
    }

    try {
      setDeletingId(id);
      const res = await fetch(`/api/designs/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "فشل حذف التصميم");
      }

      setDesigns((prev) => prev.filter((d) => d.id !== id));
      success(`تم حذف "${name}" بنجاح.`);
    } catch (e) {
      console.error(e);
      error(e instanceof Error ? e.message : "حدث خطأ أثناء الحذف");
    } finally {
      setDeletingId(null);
    }
  };

  const aiCount = designs.filter((d) => !!d.aiAnalysisJson).length;
  const cadCount = designs.length - aiCount;

  return (
    <div className="space-y-6 text-right">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border-2 border-stone-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-3xl bg-teal-800 text-white flex items-center justify-center font-bold shadow-md shrink-0">
            <FolderKanban className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-stone-900 leading-tight">
                سجل المشاريع والبترونات
              </h1>
              <span className="bg-teal-100 text-teal-800 text-xs font-mono font-bold px-2.5 py-1 rounded-full">
                {designs.length} مشروع
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-500 mt-1">
              جميع البترونات المحفوظة وتحليلات الذكاء الاصطناعي مع إمكانية فتحها وتعديلها فوراً في الاستوديو
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <Link href="/studio">
            <Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />}>
              بترون جديد
            </Button>
          </Link>
          <Link href="/vision">
            <Button variant="amber" size="md" leftIcon={<Sparkles className="w-4 h-4" />}>
              تحليل موديل بالـ AI
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-stone-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search Input (6 cols) */}
          <div className="md:col-span-6 relative">
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              placeholder="البحث باسم الموديل أو اسم الزبونة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-10 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-700 min-h-[44px]"
            />
          </div>

          {/* Client Filter (3 cols) */}
          <div className="md:col-span-3">
            <select
              value={filterClientId}
              onChange={(e) => setFilterClientId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-teal-700 min-h-[44px]"
            >
              <option value="">👤 جميع الزبائن</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Source Filter Tabs (3 cols) */}
          <div className="md:col-span-3 flex items-center bg-stone-100 p-1 rounded-2xl border border-stone-200 text-xs font-bold">
            <button
              type="button"
              onClick={() => setFilterSource("all")}
              className={cn(
                "flex-1 py-2 rounded-xl transition-all min-h-[38px]",
                filterSource === "all"
                  ? "bg-white text-stone-900 shadow-sm font-black"
                  : "text-stone-600 hover:text-stone-900"
              )}
            >
              الكل ({designs.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterSource("ai")}
              className={cn(
                "flex-1 py-2 rounded-xl transition-all min-h-[38px] flex items-center justify-center gap-1",
                filterSource === "ai"
                  ? "bg-teal-700 text-white shadow-sm font-black"
                  : "text-stone-600 hover:text-stone-900"
              )}
            >
              <Sparkles className="w-3 h-3" />
              <span>AI ({aiCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterSource("cad")}
              className={cn(
                "flex-1 py-2 rounded-xl transition-all min-h-[38px]",
                filterSource === "cad"
                  ? "bg-amber-600 text-white shadow-sm font-black"
                  : "text-stone-600 hover:text-stone-900"
              )}
            >
              CAD ({cadCount})
            </button>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      {filteredDesigns.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border-2 border-dashed border-stone-300 space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-stone-100 text-stone-400 mx-auto flex items-center justify-center">
            <FolderKanban className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-black text-stone-900">لا توجد مشاريع مطابقة</h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1">
              لم يتم العثور على أي بترون أو تصميم يطابق معايير البحث أو التصفية الحالية.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDesigns.map((design) => {
            const isAi = !!design.aiAnalysisJson;
            let optionsObj: Record<string, number> = {};
            try {
              if (design.patternOptionsJson) {
                optionsObj = JSON.parse(design.patternOptionsJson);
              }
            } catch {}

            const formattedDate = new Date(design.createdAt).toLocaleDateString("ar-SA", {
              year: "numeric",
              month: "short",
              day: "numeric",
            });

            return (
              <div
                key={design.id}
                className="bg-white rounded-3xl border-2 border-stone-200 hover:border-teal-600 hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between group select-none"
              >
                {/* Card Top */}
                <div className="p-5 space-y-3.5">
                  {/* Badge & Date Header */}
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-stone-400 flex items-center gap-1 font-mono">
                      <Calendar className="w-3 h-3" />
                      <span>{formattedDate}</span>
                    </span>

                    {isAi ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-black bg-teal-100 text-teal-900 border border-teal-200 px-2.5 py-0.5 rounded-full">
                        <Sparkles className="w-3 h-3 text-teal-700" />
                        <span>تحليل الذكاء الاصطناعي (AI)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-black bg-amber-100 text-amber-900 border border-amber-200 px-2.5 py-0.5 rounded-full">
                        <Scissors className="w-3 h-3 text-amber-700" />
                        <span>بترون هندسي (CAD)</span>
                      </span>
                    )}
                  </div>

                  {/* Title & Client Link */}
                  <div>
                    <h3 className="font-black text-stone-900 text-base group-hover:text-teal-900 transition-colors">
                      {design.name}
                    </h3>

                    <div className="flex items-center gap-2 mt-1 text-xs text-stone-600">
                      <User className="w-3.5 h-3.5 text-stone-400" />
                      {design.client ? (
                        <Link
                          href={`/clients/${design.client.id}`}
                          className="font-bold text-teal-800 hover:underline"
                        >
                          {design.client.name}
                        </Link>
                      ) : (
                        <span className="text-stone-400 font-medium">زبونة مباشرة (بدون ملف)</span>
                      )}
                    </div>
                  </div>

                  {/* Image Preview or Garment Silhouette Visual */}
                  <div className="w-full h-44 rounded-2xl bg-stone-50 border border-stone-200 overflow-hidden flex items-center justify-center p-2">
                    {design.sourceImageUrl && design.sourceImageUrl.startsWith("data:image") ? (
                      <img
                        src={design.sourceImageUrl}
                        alt={design.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-stone-400 gap-2">
                        <div className="w-12 h-12 rounded-2xl bg-stone-200 flex items-center justify-center text-stone-600">
                          <Scissors className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-bold text-stone-600">
                          قالب {design.patternDesignName}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Metric Chips */}
                  {Object.keys(optionsObj).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {optionsObj.bust && (
                        <span className="text-[10px] font-mono font-bold bg-stone-100 text-stone-700 px-2 py-0.5 rounded-md">
                          صدر: {optionsObj.bust}
                        </span>
                      )}
                      {optionsObj.waist && (
                        <span className="text-[10px] font-mono font-bold bg-stone-100 text-stone-700 px-2 py-0.5 rounded-md">
                          خصر: {optionsObj.waist}
                        </span>
                      )}
                      {optionsObj.hips && (
                        <span className="text-[10px] font-mono font-bold bg-stone-100 text-stone-700 px-2 py-0.5 rounded-md">
                          ورك: {optionsObj.hips}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Adjustments Count Notice */}
                  {design.adjustments && design.adjustments.length > 0 && (
                    <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-xl flex items-center gap-1 font-bold">
                      <span>تم تسجيل {design.adjustments.length} تعديل مخصص</span>
                    </div>
                  )}
                </div>

                {/* Card Bottom CTAs */}
                <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(design.id, design.name)}
                    disabled={deletingId === design.id}
                    className="p-2.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                    title="حذف من السجل"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <Link
                    href={`/studio?garment=${design.patternDesignName}&clientId=${design.clientId || ""}&designId=${design.id}`}
                    className="flex-1"
                  >
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full"
                      leftIcon={<ArrowUpRight className="w-4 h-4" />}
                    >
                      فتح في الاستوديو
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
