import React from "react";
import Link from "next/link";
import { getClients } from "@/features/clients/services/clientService";
import { getRecentAdjustments } from "@/features/adjustments/services/adjustmentsTracker";
import { ClientCard } from "@/features/clients/components/ClientCard";
import { AdjustmentHistoryTable } from "@/features/adjustments/components/AdjustmentHistoryTable";
import { prisma } from "@/shared/lib/prisma";
import {
  Scissors,
  Users,
  Sparkles,
  UserPlus,
  ArrowLeft,
  Layers,
  FolderKanban,
  Calendar,
  User,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/shared/components/Button";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const clients = await getClients();
  const recentAdjustments = await getRecentAdjustments(5);

  const recentDesigns = await prisma.design.findMany({
    take: 5,
    include: {
      client: true,
      adjustments: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const totalDesignsCount = await prisma.design.count();

  return (
    <div className="space-y-10 text-right">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-l from-teal-900 via-teal-800 to-stone-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl border border-teal-700/50">
        <div className="absolute top-0 left-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl -ml-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-800/80 border border-teal-600/50 text-teal-200 text-xs font-bold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>نظام تفصيل ورسم البترونات الذكي</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-3 leading-snug">
            أهلاً بكِ في استوديو <span className="text-amber-400">PatternAI</span>
          </h1>

          <p className="text-sm sm:text-base text-stone-200 leading-relaxed mb-6">
            سجلي قياسات الزبونة أو ارفعي صورة الموديل، واستخرجي بترون خياطة هندسي دقيق جاهز للطباعة على ورق A4 والقص المباشر في ثوانٍ معدودة.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/studio">
              <Button
                variant="amber"
                size="lg"
                leftIcon={<Scissors className="w-5 h-5" />}
              >
                فتح استوديو البترونات
              </Button>
            </Link>

            <Link href="/projects">
              <Button
                variant="outline"
                size="lg"
                className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:border-white/40"
                leftIcon={<FolderKanban className="w-5 h-5" />}
              >
                سجل المشاريع ({totalDesignsCount})
              </Button>
            </Link>

            <Link href="/clients/new">
              <Button
                variant="outline"
                size="lg"
                className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:border-white/40"
                leftIcon={<UserPlus className="w-5 h-5" />}
              >
                إضافة زبونة
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Action Feature Cards (4 Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Card 1: Projects Archive */}
        <Link
          href="/projects"
          className="bg-white p-6 rounded-3xl border-2 border-stone-200 shadow-sm hover:border-teal-600 transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 rounded-2xl bg-teal-800 text-white flex items-center justify-center mb-4 group-hover:scale-105 transition-transform shadow-md">
              <FolderKanban className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-stone-900 mb-1 group-hover:text-teal-900 transition-colors">
              سجل ومشاريع البترونات
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              استعراضي كافة البترونات وتصاميم الـ AI المحفوظة مع إمكانية فتحها وتعديلها فوراً.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 mt-6 pt-4 border-t border-stone-100">
            <span>استعراض السجل ({totalDesignsCount})</span>
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </div>
        </Link>

        {/* Card 2: Pattern Studio */}
        <Link
          href="/studio"
          className="bg-white p-6 rounded-3xl border-2 border-stone-200 shadow-sm hover:border-teal-600 transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Scissors className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-stone-900 mb-1 group-hover:text-teal-900 transition-colors">
              استوديو رسم البترونات
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              رسم هندسي وتعديل السنتيمترات ومحاكاة القماش مع تحميل PDF مقسم لصفحات A4.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 mt-6 pt-4 border-t border-stone-100">
            <span>توليد بترون CAD</span>
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </div>
        </Link>

        {/* Card 3: AI Vision */}
        <Link
          href="/vision"
          className="bg-white p-6 rounded-3xl border-2 border-stone-200 shadow-sm hover:border-teal-600 transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-stone-900 mb-1 group-hover:text-teal-900 transition-colors">
              تحليل الموديل بالـ AI
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              ارفعي حتى 3 صور (أمام، ظهر، قماش) وسيقوم Gemini باستخراج القصة لقصها فوراً.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-teal-700 mt-6 pt-4 border-t border-stone-100">
            <span>رفع صور الموديل</span>
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </div>
        </Link>

        {/* Card 4: Clients & Measurements */}
        <Link
          href="/clients"
          className="bg-white p-6 rounded-3xl border-2 border-stone-200 shadow-sm hover:border-teal-600 transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-800 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-stone-900 mb-1 group-hover:text-teal-900 transition-colors">
              الزبائن والقياسات
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              إدارة ملفات الزبونات مع مانيكان توضيحي يحفظ السنتيمترات في قاعدة البيانات.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-700 mt-6 pt-4 border-t border-stone-100">
            <span>عرض الزبائن ({clients.length})</span>
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </div>
        </Link>
      </div>

      {/* SECTION: Recent 5 Saved Projects */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Link
            href="/projects"
            className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1"
          >
            <span>عرض كل المشاريع ({totalDesignsCount})</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-stone-900">سجل آخر 5 مشاريع دخلتها</h2>
            <FolderKanban className="w-5 h-5 text-teal-700" />
          </div>
        </div>

        {recentDesigns.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {recentDesigns.map((design) => {
              const isAi = !!design.aiAnalysisJson;
              const formattedDate = new Date(design.createdAt).toLocaleDateString("ar-SA", {
                month: "short",
                day: "numeric",
              });

              return (
                <div
                  key={design.id}
                  className="bg-white p-4 rounded-3xl border-2 border-stone-200 hover:border-teal-600 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-3 group"
                >
                  <div className="space-y-2.5">
                    {/* Header Badge */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-stone-400 font-mono flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formattedDate}</span>
                      </span>

                      {isAi ? (
                        <span className="text-[10px] font-black bg-teal-100 text-teal-900 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                          <Sparkles className="w-2.5 h-2.5 text-teal-700" />
                          <span>AI</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-black bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                          CAD
                        </span>
                      )}
                    </div>

                    {/* Thumbnail / Preview */}
                    <div className="w-full h-28 rounded-2xl bg-stone-50 border border-stone-100 overflow-hidden flex items-center justify-center p-1.5">
                      {design.sourceImageUrl && design.sourceImageUrl.startsWith("data:image") ? (
                        <img
                          src={design.sourceImageUrl}
                          alt={design.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-stone-400 gap-1">
                          <Scissors className="w-5 h-5 text-stone-500" />
                          <span className="text-[10px] font-bold text-stone-500">
                            {design.patternDesignName}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Title & Client */}
                    <div>
                      <h4 className="font-bold text-xs text-stone-900 line-clamp-1 group-hover:text-teal-900">
                        {design.name}
                      </h4>
                      <div className="flex items-center gap-1 text-[11px] text-stone-500 mt-0.5">
                        <User className="w-3 h-3 text-stone-400" />
                        <span>{design.client?.name || "زبونة مباشرة"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Link */}
                  <Link
                    href={`/studio?garment=${design.patternDesignName}&clientId=${design.clientId || ""}&designId=${design.id}`}
                  >
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full text-xs py-2"
                      leftIcon={<ArrowUpRight className="w-3.5 h-3.5" />}
                    >
                      فتح في الاستوديو
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 bg-white rounded-3xl border border-stone-200 text-center">
            <p className="text-sm text-stone-500">لا توجد مشاريع محفوظة بعد. افتحي الاستوديو أو حللي صورة بالـ AI للبدء!</p>
          </div>
        )}
      </div>

      {/* Recent Clients Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Link
            href="/clients"
            className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1"
          >
            <span>عرض كل الزبائن</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-stone-900">آخر الزبونات المسجلات</h2>
            <Users className="w-5 h-5 text-teal-700" />
          </div>
        </div>

        {clients.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clients.slice(0, 3).map((client) => (
              <ClientCard key={client.id} client={client} />
            ))}
          </div>
        ) : (
          <div className="p-8 bg-white rounded-3xl border border-stone-200 text-center">
            <p className="text-sm text-stone-500">لا يوجد زبائن مسجلين بعد.</p>
          </div>
        )}
      </div>

      {/* Adjustments & Continuous Learning Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs text-stone-500">
            يتعلم النظام تلقائياً من كل تصحيح تسوينه
          </span>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-stone-900">سجل التعديلات والتعلم الذكي</h2>
            <Layers className="w-5 h-5 text-teal-700" />
          </div>
        </div>

        <AdjustmentHistoryTable items={recentAdjustments} />
      </div>
    </div>
  );
}
