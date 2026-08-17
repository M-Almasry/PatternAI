"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import type { PatternDraft, SvgLayerVisibility, PatternAnnotation } from "../types";
import { renderPatternSvg } from "../exporters/svgRenderer";
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Ruler,
  Crosshair,
  HelpCircle,
  Type,
  Trash2,
  Edit3,
  Bold,
  X,
  Undo2,
  Redo2,
} from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { CanvasThemeSelector, type CanvasTheme } from "./CanvasThemeSelector";
import { KeyboardShortcutsModal } from "./KeyboardShortcutsModal";
import { PatternAnnotationModal } from "./PatternAnnotationModal";

export interface PatternCanvasProps {
  draft: PatternDraft;
  visibility: SvgLayerVisibility;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  selectedPieceId?: string;
  onAddAnnotation?: (annotation: PatternAnnotation) => void;
  onUpdateAnnotation?: (annotation: PatternAnnotation) => void;
  onDeleteAnnotation?: (annotationId: string) => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  undoCount?: number;
  redoCount?: number;
}

export function PatternCanvas({
  draft,
  visibility,
  isFullscreen = false,
  onToggleFullscreen,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
  undoCount = 0,
  redoCount = 0,
}: PatternCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [mouseCoords, setMouseCoords] = useState<{ xMm: number; yMm: number } | null>(null);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [theme, setTheme] = useState<CanvasTheme>("atelier");
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  // --- Interactive Annotation / Text State ---
  const [isAddingTextMode, setIsAddingTextMode] = useState(false);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);
  const [editingAnnotation, setEditingAnnotation] = useState<PatternAnnotation | null>(null);
  const [newNoteCoords, setNewNoteCoords] = useState<{ x: number; y: number } | null>(null);

  // Dragging single selected annotation
  const [isDraggingAnnotation, setIsDraggingAnnotation] = useState(false);
  const [annotationDragOffset, setAnnotationDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const activeSelectedAnnotation = (draft.annotations || []).find((a) => a.id === selectedAnnotationId) || null;

  const svgContent = renderPatternSvg(draft, visibility, selectedAnnotationId);

  // Dynamic Fit-To-Screen Scale calculation
  const handleFitToScreen = useCallback(() => {
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    if (!clientWidth || !clientHeight) return;

    const paddingX = 70;
    const paddingY = 70;
    const w = draft.totalWidthMm || 1200;
    const h = draft.totalHeightMm || 1200;

    const scaleX = (clientWidth - paddingX) / w;
    const scaleY = (clientHeight - paddingY) / h;

    const optimalScale = Math.min(Math.max(Math.min(scaleX, scaleY), 0.05), 1.2);

    setScale(optimalScale);
    setPosition({ x: 0, y: 0 });
  }, [draft.totalWidthMm, draft.totalHeightMm]);

  // Auto fit on mount & garment change
  useEffect(() => {
    const timer = setTimeout(() => {
      handleFitToScreen();
    }, 60);

    const handleResize = () => handleFitToScreen();
    window.addEventListener("resize", handleResize);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", handleResize);
    };
  }, [draft.id, draft.garmentType, draft.totalWidthMm, draft.totalHeightMm, isFullscreen, handleFitToScreen]);

  const handleActualScale = () => {
    setScale(1.0);
    setPosition({ x: 0, y: 0 });
  };

  const handleZoomIn = () => setScale((prev) => Math.min(prev * 1.2, 5.0));
  const handleZoomOut = () => setScale((prev) => Math.max(prev / 1.2, 0.05));

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === "Space" && !e.repeat) {
        setIsSpacePressed(true);
      } else if (e.key === "+" || e.key === "=") {
        handleZoomIn();
      } else if (e.key === "-" || e.key === "_") {
        handleZoomOut();
      } else if (e.key === "0") {
        handleFitToScreen();
      } else if (e.key === "1") {
        handleActualScale();
      } else if (e.key === "f" || e.key === "F") {
        onToggleFullscreen?.();
      } else if (e.key === "t" || e.key === "T") {
        setIsAddingTextMode((prev) => !prev);
      } else if (e.key === "Escape") {
        setSelectedAnnotationId(null);
        setIsAddingTextMode(false);
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedAnnotationId) {
          onDeleteAnnotation?.(selectedAnnotationId);
          setSelectedAnnotationId(null);
        }
      } else if (e.key === "?") {
        setIsShortcutsOpen((prev) => !prev);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        setIsSpacePressed(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [handleFitToScreen, onToggleFullscreen, selectedAnnotationId, onDeleteAnnotation]);

  // Pointer Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    // 1. If in "Add Text" mode, place a new note at click point
    if (isAddingTextMode && mouseCoords) {
      setNewNoteCoords({ x: mouseCoords.xMm, y: mouseCoords.yMm });
      setIsAddingTextMode(false);
      return;
    }

    // 2. Check if clicked on an annotation to select and drag it
    const target = e.target as HTMLElement;
    const annotationGroup = target.closest(".annotation-item") as SVGGraphicsElement | null;
    if (annotationGroup) {
      const annId = annotationGroup.getAttribute("data-annotation-id");
      if (annId && mouseCoords) {
        setSelectedAnnotationId(annId);
        const annObj = (draft.annotations || []).find((a) => a.id === annId);
        if (annObj) {
          setIsDraggingAnnotation(true);
          setAnnotationDragOffset({
            x: mouseCoords.xMm - annObj.xMm,
            y: mouseCoords.yMm - annObj.yMm,
          });
        }
        return;
      }
    }

    // Clicked on empty space: deselect annotation
    if (!annotationGroup) {
      setSelectedAnnotationId(null);
    }

    // 3. Canvas Pan
    if (e.button === 0 || e.button === 1 || isSpacePressed) {
      setIsDraggingCanvas(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    let curXmm = 0;
    let curYmm = 0;
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const cursorX = e.clientX - rect.left - rect.width / 2 - position.x;
      const cursorY = e.clientY - rect.top - rect.height / 2 - position.y;

      curXmm = Math.round((cursorX / scale + (draft.totalWidthMm || 1200) / 2) * 10) / 10;
      curYmm = Math.round((cursorY / scale + (draft.totalHeightMm || 1200) / 2) * 10) / 10;

      setMouseCoords({ xMm: curXmm, yMm: curYmm });
    }

    // Dragging selected annotation
    if (isDraggingAnnotation && selectedAnnotationId && activeSelectedAnnotation) {
      const newX = Math.round(curXmm - annotationDragOffset.x);
      const newY = Math.round(curYmm - annotationDragOffset.y);
      onUpdateAnnotation?.({
        ...activeSelectedAnnotation,
        xMm: newX,
        yMm: newY,
      });
      return;
    }

    // Dragging canvas viewport
    if (isDraggingCanvas) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDraggingCanvas(false);
    setIsDraggingAnnotation(false);
  };

  // Attach native non-passive wheel listener to strictly isolate trackpad gestures, two-finger pan, and pinch-zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleNativeWheel = (e: WheelEvent) => {
      // 1. Strict Isolation: Prevent browser from scrolling the web page or triggering browser-level pinch zoom
      e.preventDefault();
      e.stopPropagation();

      if (e.ctrlKey || e.metaKey) {
        // Trackpad pinch-to-zoom or Ctrl + Scroll
        const zoomFactor = e.deltaY < 0 ? 1.06 : 0.94;

        setScale((prevScale) => {
          const newScale = Math.min(Math.max(prevScale * zoomFactor, 0.05), 5.0);

          const rect = el.getBoundingClientRect();
          const mouseX = e.clientX - rect.left - rect.width / 2;
          const mouseY = e.clientY - rect.top - rect.height / 2;

          setPosition((prevPos) => ({
            x: mouseX - (mouseX - prevPos.x) * (newScale / prevScale),
            y: mouseY - (mouseY - prevPos.y) * (newScale / prevScale),
          }));

          return newScale;
        });
      } else {
        // Two-finger trackpad panning or mouse wheel scroll: Pan the CAD canvas only!
        setPosition((prev) => ({
          x: prev.x - e.deltaX * 1.0,
          y: prev.y - e.deltaY * 1.0,
        }));
      }
    };

    el.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleNativeWheel);
    };
  }, []);

  // Update styling directly on the selected annotation
  const handleUpdateSelectedStyle = (updates: Partial<PatternAnnotation>) => {
    if (!activeSelectedAnnotation) return;
    onUpdateAnnotation?.({
      ...activeSelectedAnnotation,
      ...updates,
    });
  };

  const getThemeClass = () => {
    switch (theme) {
      case "blueprint":
        return "bg-[#0b1b36] border-[#1e3a8a] text-cyan-200";
      case "dark":
        return "bg-stone-950 border-stone-800 text-stone-200";
      case "atelier":
      default:
        return "bg-[#f8f6f0] border-stone-300 text-stone-900";
    }
  };

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden border-2 shadow-xl flex flex-col select-none transition-all duration-300",
        getThemeClass(),
        isFullscreen
          ? "fixed inset-0 z-50 rounded-none h-screen w-screen"
          : "h-[640px] rounded-3xl"
      )}
    >
      {/* Active Selected Annotation Floating Control Toolbar */}
      {activeSelectedAnnotation && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-stone-900/95 backdrop-blur-md text-white px-4 py-2 rounded-2xl border border-sky-500 shadow-2xl flex flex-wrap items-center gap-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2 pr-1 border-r border-stone-700">
            <span className="text-xs font-bold text-sky-400">النص المحدد:</span>
            <span className="text-xs font-medium text-stone-200 max-w-[120px] truncate">
              "{activeSelectedAnnotation.text}"
            </span>
          </div>

          {/* Font Size Selector */}
          <div className="flex items-center gap-1 bg-stone-800 p-1 rounded-xl">
            {[
              { size: 11, label: "صغير" },
              { size: 14, label: "متوسط" },
              { size: 18, label: "كبير" },
              { size: 24, label: "ضخم" },
            ].map((fs) => (
              <button
                key={fs.size}
                type="button"
                onClick={() => handleUpdateSelectedStyle({ fontSize: fs.size })}
                className={cn(
                  "px-2 py-0.5 text-[11px] font-bold rounded-lg transition-all",
                  (activeSelectedAnnotation.fontSize || 14) === fs.size
                    ? "bg-sky-600 text-white shadow-sm"
                    : "text-stone-300 hover:bg-stone-700"
                )}
              >
                {fs.label}
              </button>
            ))}
          </div>

          {/* Bold Weight Toggle */}
          <button
            type="button"
            onClick={() =>
              handleUpdateSelectedStyle({
                fontWeight: activeSelectedAnnotation.fontWeight === "bold" ? "normal" : "bold",
              })
            }
            className={cn(
              "p-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1 border",
              activeSelectedAnnotation.fontWeight === "bold"
                ? "bg-sky-600 border-sky-400 text-white"
                : "border-stone-700 text-stone-300 hover:bg-stone-800"
            )}
            title="سُمك الخط (عريض / عادي)"
          >
            <Bold className="w-3.5 h-3.5" />
            <span>خميل</span>
          </button>

          {/* Color Pills */}
          <div className="flex items-center gap-1.5 px-1">
            {[
              { id: "teal", bg: "bg-teal-600" },
              { id: "amber", bg: "bg-amber-500" },
              { id: "blue", bg: "bg-blue-600" },
              { id: "rose", bg: "bg-rose-600" },
              { id: "dark", bg: "bg-stone-900 border border-stone-600" },
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleUpdateSelectedStyle({ color: c.id as PatternAnnotation["color"] })}
                className={cn(
                  "w-5 h-5 rounded-full transition-all cursor-pointer",
                  c.bg,
                  activeSelectedAnnotation.color === c.id
                    ? "ring-2 ring-white scale-110 shadow-sm"
                    : "opacity-70 hover:opacity-100"
                )}
              />
            ))}
          </div>

          <div className="w-[1px] h-4 bg-stone-700" />

          {/* Edit Text Button */}
          <button
            type="button"
            onClick={() => setEditingAnnotation(activeSelectedAnnotation)}
            className="p-1.5 text-stone-300 hover:text-white hover:bg-stone-800 rounded-xl transition-colors"
            title="تعديل نص الملاحظة"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          {/* Delete Button */}
          <button
            type="button"
            onClick={() => {
              onDeleteAnnotation?.(activeSelectedAnnotation.id);
              setSelectedAnnotationId(null);
            }}
            className="p-1.5 text-rose-400 hover:text-rose-200 hover:bg-rose-950/60 rounded-xl transition-colors"
            title="حذف هذا النص"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Close Toolbar */}
          <button
            type="button"
            onClick={() => setSelectedAnnotationId(null)}
            className="p-1 text-stone-400 hover:text-stone-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Floating Control Bar */}
      <div className="absolute top-4 right-4 z-30 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 bg-stone-900/95 backdrop-blur-md p-1.5 rounded-2xl border border-stone-700/80 shadow-2xl">
          {/* UNDO & REDO CAD QUICK BUTTONS */}
          {onUndo && (
            <button
              type="button"
              disabled={!canUndo}
              onClick={onUndo}
              className={cn(
                "p-2 rounded-xl transition-all min-h-[38px] min-w-[38px] flex items-center justify-center gap-1 cursor-pointer",
                canUndo
                  ? "text-amber-400 hover:text-amber-300 hover:bg-stone-800"
                  : "text-stone-600 opacity-40 cursor-not-allowed"
              )}
              title="تراجع عن آخر خطوة (Ctrl + Z)"
            >
              <Undo2 className="w-4 h-4" />
              {undoCount > 0 && <span className="text-[10px] font-mono font-bold text-amber-400">{undoCount}</span>}
            </button>
          )}

          {onRedo && (
            <button
              type="button"
              disabled={!canRedo}
              onClick={onRedo}
              className={cn(
                "p-2 rounded-xl transition-all min-h-[38px] min-w-[38px] flex items-center justify-center gap-1 cursor-pointer",
                canRedo
                  ? "text-teal-400 hover:text-teal-300 hover:bg-stone-800"
                  : "text-stone-600 opacity-40 cursor-not-allowed"
              )}
              title="إعادة التقدم بالخطوة (Ctrl + Y)"
            >
              <Redo2 className="w-4 h-4" />
              {redoCount > 0 && <span className="text-[10px] font-mono font-bold text-teal-400">{redoCount}</span>}
            </button>
          )}

          <div className="w-[1px] h-4 bg-stone-700 mx-0.5" />

          {/* ADD TEXT / ANNOTATION TOOL BUTTON */}
          <button
            type="button"
            onClick={() => setIsAddingTextMode(!isAddingTextMode)}
            className={cn(
              "px-3 py-1.5 text-xs font-bold rounded-xl transition-all min-h-[38px] flex items-center gap-1.5 cursor-pointer",
              isAddingTextMode
                ? "bg-amber-500 text-stone-950 shadow-md font-black ring-2 ring-amber-300 animate-pulse"
                : "text-stone-300 hover:text-amber-400 hover:bg-stone-800"
            )}
            title="إضافة نص أو ملاحظة وتثبيتها على البترون (T)"
          >
            <Type className="w-4 h-4" />
            <span>{isAddingTextMode ? "انقري على اللوحة لوضع النص" : "+ إضافة نص / ملاحظة"}</span>
          </button>

          <div className="w-[1px] h-4 bg-stone-700 mx-0.5" />

          {/* Zoom & Fit Actions */}
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-2 text-stone-200 hover:text-white hover:bg-stone-800 rounded-xl transition-all min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
            title="تكبير (+)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleZoomOut}
            className="p-2 text-stone-200 hover:text-white hover:bg-stone-800 rounded-xl transition-all min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
            title="تصغير (-)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleFitToScreen}
            className="px-2.5 py-1.5 text-xs font-bold text-teal-400 hover:text-teal-300 hover:bg-stone-800 rounded-xl transition-all min-h-[38px] flex items-center gap-1.5 cursor-pointer"
            title="ملاءمة الشاشة بالكامل (0)"
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>ملاءمة</span>
          </button>

          <button
            type="button"
            onClick={handleActualScale}
            className="px-2.5 py-1.5 text-xs font-mono font-bold text-amber-400 hover:text-amber-300 hover:bg-stone-800 rounded-xl transition-all min-h-[38px] flex items-center gap-1 cursor-pointer"
            title="مقياس 100% حقيقي (1)"
          >
            <span>{Math.round(scale * 100)}%</span>
          </button>

          <div className="w-[1px] h-4 bg-stone-700 mx-0.5" />

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="p-2 text-stone-200 hover:text-white hover:bg-stone-800 rounded-xl transition-all min-h-[38px] min-w-[38px] flex items-center justify-center text-teal-400 cursor-pointer"
            title={isFullscreen ? "تصغير الشاشة (F)" : "ملء الشاشة بالكامل (F)"}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setIsShortcutsOpen(true)}
            className="p-2 text-stone-400 hover:text-stone-200 hover:bg-stone-800 rounded-xl transition-all min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
            title="اختصارات التحكم (?)"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

        {/* Canvas Theme Selector */}
        <CanvasThemeSelector theme={theme} onChange={setTheme} />
      </div>

      {/* Live Real-World Coordinates HUD */}
      <div className="absolute bottom-4 left-4 z-30 flex items-center gap-3 bg-stone-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-2xl border border-stone-700 text-stone-300 text-xs font-mono shadow-xl">
        <div className="flex items-center gap-1.5 text-teal-400 font-bold">
          <Ruler className="w-3.5 h-3.5" />
          <span>الأبعاد: {draft.totalWidthMm} × {draft.totalHeightMm} مم</span>
        </div>

        {mouseCoords && (
          <>
            <span className="text-stone-600">|</span>
            <span className="text-amber-400 font-bold">
              X: {mouseCoords.xMm} مم ، Y: {mouseCoords.yMm} مم
            </span>
          </>
        )}

        <span className="text-stone-600">|</span>
        <span className="text-stone-400 font-sans">{draft.pieces.length} أجزاء تفصيل</span>
      </div>

      {/* Main Interactive CAD Viewport (Strictly gesture-isolated from browser page) */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          handleMouseUp();
          setMouseCoords(null);
        }}
        style={{
          touchAction: "none",
          overscrollBehavior: "contain",
        }}
        className={cn(
          "w-full h-full flex items-center justify-center overflow-hidden touch-none",
          isAddingTextMode
            ? "cursor-crosshair"
            : isDraggingAnnotation
            ? "cursor-grab"
            : isDraggingCanvas || isSpacePressed
            ? "cursor-grabbing"
            : "cursor-default"
        )}
      >
        <div
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transformOrigin: "center center",
            transition: isDraggingCanvas || isDraggingAnnotation ? "none" : "transform 0.08s ease-out",
          }}
          dangerouslySetInnerHTML={{ __html: svgContent }}
          className={cn(
            "select-none transition-all",
            theme === "blueprint" && "contrast-125 saturate-150",
            theme === "atelier" ? "drop-shadow-xl" : "drop-shadow-2xl"
          )}
        />
      </div>

      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      {/* Modal for Creating New Annotation */}
      {newNoteCoords && (
        <PatternAnnotationModal
          isOpen={true}
          onClose={() => setNewNoteCoords(null)}
          xMm={newNoteCoords.x}
          yMm={newNoteCoords.y}
          onAddAnnotation={(ann) => {
            onAddAnnotation?.(ann);
            setSelectedAnnotationId(ann.id);
            setNewNoteCoords(null);
          }}
        />
      )}

      {/* Modal for Editing Existing Annotation */}
      {editingAnnotation && (
        <PatternAnnotationModal
          isOpen={true}
          onClose={() => setEditingAnnotation(null)}
          xMm={editingAnnotation.xMm}
          yMm={editingAnnotation.yMm}
          existingAnnotation={editingAnnotation}
          onAddAnnotation={(updatedAnn) => {
            onUpdateAnnotation?.(updatedAnn);
            setEditingAnnotation(null);
          }}
        />
      )}
    </div>
  );
}
