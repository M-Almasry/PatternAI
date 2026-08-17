"use client";

import React, { useState } from "react";
import { Modal } from "@/shared/components/Modal";
import { Button } from "@/shared/components/Button";
import type { NamedSnapshot } from "../hooks/useStudioHistory";
import { History, Plus, RotateCcw, Trash2, Bookmark, Check } from "lucide-react";
import { cn } from "@/shared/utils/cn";

export interface StudioMilestonesModalProps {
  isOpen: boolean;
  onClose: () => void;
  milestones: NamedSnapshot[];
  onSaveMilestone: (name: string) => void;
  onRestoreMilestone: (milestone: NamedSnapshot) => void;
  onDeleteMilestone: (id: string) => void;
}

export function StudioMilestonesModal({
  isOpen,
  onClose,
  milestones,
  onSaveMilestone,
  onRestoreMilestone,
  onDeleteMilestone,
}: StudioMilestonesModalProps) {
  const [newVersionName, setNewVersionName] = useState("");
  const [restoredId, setRestoredId] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVersionName.trim()) return;
    onSaveMilestone(newVersionName.trim());
    setNewVersionName("");
  };

  const handleRestore = (m: NamedSnapshot) => {
    onRestoreMilestone(m);
    setRestoredId(m.id);
    setTimeout(() => {
      setRestoredId(null);
      onClose();
    }, 400);
  };

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" }) + " - " + d.toLocaleDateString("ar-SA");
    } catch {
      return iso;
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="سجل النسخ المحفوظة (Version Milestones)"
      description="احفظي نسخاً متعددة من البترون والقياسات للرجوع إليها أو المقارنة بين التعديلات"
      maxWidth="md"
    >
      <div className="space-y-4 text-right">
        {/* Quick Save New Version Form */}
        <form onSubmit={handleSave} className="p-3 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
          <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
            <Bookmark className="w-3.5 h-3.5 text-teal-700" />
            <span>حفظ الحالة الحالية كنسخة مسودة جديدة:</span>
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newVersionName}
              onChange={(e) => setNewVersionName(e.target.value)}
              placeholder="مثال: بروفة أولى، تعديل طول الفستان، خصر ضيق..."
              className="flex-1 px-3 py-2 text-xs font-medium bg-white rounded-xl border border-stone-300 text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
            <Button type="submit" variant="primary" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
              حفظ النسخة
            </Button>
          </div>
        </form>

        {/* Milestones List */}
        <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
          {milestones.length === 0 ? (
            <div className="p-8 text-center bg-stone-50 rounded-2xl border border-dashed border-stone-300 space-y-2">
              <History className="w-8 h-8 text-stone-300 mx-auto" />
              <p className="text-xs text-stone-500 font-medium">لا توجد نسخ مسودة محفوظة بعد.</p>
              <p className="text-[11px] text-stone-400">
                يمكنك حفظ نقطة زمنية للبترون للعودة إليها في أي وقت وتجربة تعديلات مختلفة بأمان.
              </p>
            </div>
          ) : (
            milestones.map((m) => {
              const isJustRestored = restoredId === m.id;

              return (
                <div
                  key={m.id}
                  className={cn(
                    "p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 select-none",
                    isJustRestored
                      ? "bg-teal-50 border-teal-600 scale-[0.99]"
                      : "bg-white border-stone-200 hover:border-teal-300 hover:shadow-sm"
                  )}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-stone-900 truncate">{m.name}</span>
                      <span className="text-[10px] font-mono bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded-md">
                        {m.snapshot.garmentType}
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-400 font-sans">
                      {formatDate(m.createdAt)} • خصر {m.snapshot.waist} / صدر {m.snapshot.bust} • {m.snapshot.annotations?.length || 0} ملاحظات
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleRestore(m)}
                      className="px-2.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold flex items-center gap-1 border border-teal-200 transition-colors"
                      title="استعادة هذه النسخة"
                    >
                      {isJustRestored ? <Check className="w-3.5 h-3.5 text-teal-700" /> : <RotateCcw className="w-3.5 h-3.5" />}
                      <span>{isJustRestored ? "تمت الاستعادة" : "استعادة"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteMilestone(m.id)}
                      className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                      title="حذف هذه النسخة"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
}
