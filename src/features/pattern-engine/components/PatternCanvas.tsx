"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import type { PatternDraft, SvgLayerVisibility } from "../types";
import { renderPatternSvg } from "../exporters/svgRenderer";
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Ruler,
  Hand,
  Crosshair,
} from "lucide-react";
import { cn } from "@/shared/utils/cn";

export interface PatternCanvasProps {
  draft: PatternDraft;
  visibility: SvgLayerVisibility;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export function PatternCanvas({
  draft,
  visibility,
  isFullscreen = false,
  onToggleFullscreen,
}: PatternCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.85);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [mouseCoords, setMouseCoords] = useState<{ xMm: number; yMm: number } | null>(null);
  const [isSpacePressed, setIsSpacePressed] = useState(false);

  const svgContent = renderPatternSvg(draft, visibility);

  // Reset view to center & fit pattern
  const handleFitToScreen = useCallback(() => {
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    const padding = 80;
    const scaleX = (clientWidth - padding) / draft.totalWidthMm;
    const scaleY = (clientHeight - padding) / draft.totalHeightMm;
    const optimalScale = Math.min(Math.max(Math.min(scaleX, scaleY), 0.2), 1.5);

    setScale(optimalScale);
    setPosition({ x: 0, y: 0 });
  }, [draft.totalWidthMm, draft.totalHeightMm]);

  // Actual 1:1 Scale
  const handleActualScale = () => {
    setScale(1.0);
    setPosition({ x: 0, y: 0 });
  };

  const handleZoomIn = () => setScale((prev) => Math.min(prev * 1.2, 5.0));
  const handleZoomOut = () => setScale((prev) => Math.max(prev / 1.2, 0.15));

  // Key listeners (Space for Hand tool, ESC for fullscreen, +, -, 0)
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
  }, [handleFitToScreen, onToggleFullscreen]);

  // Mouse & Touchpad Pan Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0 || e.button === 1 || isSpacePressed) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }

    // Calculate real mm coordinates based on container center
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const cursorX = e.clientX - rect.left - rect.width / 2 - position.x;
      const cursorY = e.clientY - rect.top - rect.height / 2 - position.y;

      const xMm = Math.round((cursorX / scale + draft.totalWidthMm / 2) * 10) / 10;
      const yMm = Math.round((cursorY / scale + draft.totalHeightMm / 2) * 10) / 10;

      setMouseCoords({ xMm, yMm });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  // Laptop Trackpad: 2-finger scroll = Pan, Pinch/Ctrl+scroll = Zoom at cursor!
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();

    if (e.ctrlKey || e.metaKey) {
      // Pinch to Zoom centered at mouse position
      const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
      const newScale = Math.min(Math.max(scale * zoomFactor, 0.15), 5.0);

      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left - rect.width / 2;
        const mouseY = e.clientY - rect.top - rect.height / 2;

        const newPosX = mouseX - (mouseX - position.x) * (newScale / scale);
        const newPosY = mouseY - (mouseY - position.y) * (newScale / scale);

        setScale(newScale);
        setPosition({ x: newPosX, y: newPosY });
      } else {
        setScale(newScale);
      }
    } else {
      // 2-finger trackpad natural pan in both X and Y
      setPosition((prev) => ({
        x: prev.x - e.deltaX * 0.9,
        y: prev.y - e.deltaY * 0.9,
      }));
    }
  };

  return (
    <div
      className={cn(
        "relative w-full bg-stone-950 overflow-hidden border-2 border-stone-800 shadow-2xl flex flex-col select-none transition-all duration-300",
        isFullscreen
          ? "fixed inset-0 z-50 rounded-none h-screen w-screen"
          : "h-[680px] rounded-3xl"
      )}
    >
      {/* Top Pro CAD Header Bar */}
      <div className="absolute top-4 right-4 z-30 flex flex-wrap items-center gap-2 bg-stone-900/95 backdrop-blur-md p-2 rounded-2xl border border-stone-700/80 shadow-2xl">
        <button
          type="button"
          onClick={handleZoomIn}
          className="p-2.5 text-stone-200 hover:text-white hover:bg-stone-800 rounded-xl transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
          title="تكبير (+)"
        >
          <ZoomIn className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={handleZoomOut}
          className="p-2.5 text-stone-200 hover:text-white hover:bg-stone-800 rounded-xl transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
          title="تصغير (-)"
        >
          <ZoomOut className="w-5 h-5" />
        </button>

        <div className="w-[1px] h-6 bg-stone-700 mx-1" />

        <button
          type="button"
          onClick={handleFitToScreen}
          className="px-3 py-2 text-xs font-bold text-teal-400 hover:text-teal-300 hover:bg-stone-800 rounded-xl transition-all min-h-[44px] flex items-center gap-1.5"
          title="ملاءمة الشاشة بالكامل (0)"
        >
          <Crosshair className="w-4 h-4" />
          <span>ملاءمة</span>
        </button>

        <button
          type="button"
          onClick={handleActualScale}
          className="px-3 py-2 text-xs font-mono font-bold text-amber-400 hover:text-amber-300 hover:bg-stone-800 rounded-xl transition-all min-h-[44px] flex items-center gap-1.5"
          title="مقياس 100% حقيقي (1)"
        >
          <span>{Math.round(scale * 100)}%</span>
        </button>

        <div className="w-[1px] h-6 bg-stone-700 mx-1" />

        <button
          type="button"
          onClick={onToggleFullscreen}
          className="p-2.5 text-stone-200 hover:text-white hover:bg-stone-800 rounded-xl transition-all min-h-[44px] min-w-[44px] flex items-center justify-center text-teal-400"
          title={isFullscreen ? "تصغير الشاشة (F)" : "ملء الشاشة بالكامل (F)"}
        >
          {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Floating Trackpad Navigation Guide (Top Left) */}
      <div className="absolute top-4 left-4 z-30 hidden sm:flex items-center gap-2 bg-stone-900/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-stone-700/80 text-stone-300 text-xs">
        <Hand className="w-4 h-4 text-amber-400" />
        <span>إصبعين على التتش باد للتحريك • قرص بإصبعين للتكبير • مسطرة Space للسحب</span>
      </div>

      {/* Live Real-World Coordinates & Dimension HUD (Bottom Left) */}
      <div className="absolute bottom-4 left-4 z-30 flex items-center gap-3 bg-stone-900/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-stone-700 text-stone-300 text-xs font-mono shadow-xl">
        <div className="flex items-center gap-1.5 text-teal-400 font-bold">
          <Ruler className="w-4 h-4" />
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
        <span className="text-stone-400 font-sans">{draft.pieces.length} قطع تفصيل</span>
      </div>

      {/* Main Interactive CAD Viewport */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          handleMouseUp();
          setMouseCoords(null);
        }}
        onWheel={handleWheel}
        className={cn(
          "w-full h-full flex items-center justify-center overflow-hidden",
          isDragging || isSpacePressed ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        <div
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transformOrigin: "center center",
            transition: isDragging ? "none" : "transform 0.05s ease-out",
          }}
          dangerouslySetInnerHTML={{ __html: svgContent }}
          className="drop-shadow-2xl select-none pointer-events-none"
        />
      </div>
    </div>
  );
}
