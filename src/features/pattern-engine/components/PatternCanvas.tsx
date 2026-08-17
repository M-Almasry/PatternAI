"use client";

import React, { useState, useRef } from "react";
import type { PatternDraft, SvgLayerVisibility } from "../types";
import { renderPatternSvg } from "../exporters/svgRenderer";
import { ZoomIn, ZoomOut, Ruler } from "lucide-react";

export interface PatternCanvasProps {
  draft: PatternDraft;
  visibility: SvgLayerVisibility;
}

export function PatternCanvas({ draft, visibility }: PatternCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.85);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const svgContent = renderPatternSvg(draft, visibility);

  // Zoom helpers
  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.15, 3.0));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.15, 0.3));
  const handleResetZoom = () => {
    setScale(0.85);
    setPosition({ x: 0, y: 0 });
  };

  // Mouse pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Primary click only
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  // Wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
    setScale((prev) => Math.min(Math.max(prev * zoomFactor, 0.3), 3.0));
  };

  return (
    <div className="relative w-full h-[600px] bg-stone-900 rounded-3xl overflow-hidden border-2 border-stone-300 shadow-inner flex flex-col select-none">
      {/* Floating Canvas Controls Header */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2 bg-stone-900/90 backdrop-blur-md p-2 rounded-2xl border border-stone-700 shadow-xl">
        <button
          type="button"
          onClick={handleZoomIn}
          className="p-2.5 text-stone-200 hover:text-white hover:bg-stone-800 rounded-xl transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
          title="تكبير (Zoom In)"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          className="p-2.5 text-stone-200 hover:text-white hover:bg-stone-800 rounded-xl transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
          title="تصغير (Zoom Out)"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <div className="w-[1px] h-6 bg-stone-700 mx-1" />
        <button
          type="button"
          onClick={handleResetZoom}
          className="p-2.5 text-stone-200 hover:text-white hover:bg-stone-800 rounded-xl transition-all min-h-[44px] min-w-[44px] flex items-center justify-center text-xs font-mono font-bold"
          title="إعادة ضبط الرؤية"
        >
          {Math.round(scale * 100)}%
        </button>
      </div>

      {/* Canvas Info Badge (Bottom Left) */}
      <div className="absolute bottom-4 left-4 z-20 bg-stone-900/90 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-stone-700 text-stone-300 text-xs font-mono flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-teal-400 font-bold">
          <Ruler className="w-4 h-4" />
          <span>{draft.totalWidthMm} × {draft.totalHeightMm} مم</span>
        </div>
        <span className="text-stone-600">|</span>
        <span>{draft.pieces.length} قطع</span>
        <span className="text-stone-600">|</span>
        <span className="text-amber-400 font-sans font-semibold">
          هامش خياطة: {draft.seamAllowanceMm / 10} سم
        </span>
      </div>

      {/* SVG Pattern Viewport */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        className={`w-full h-full flex items-center justify-center overflow-hidden cursor-${
          isDragging ? "grabbing" : "grab"
        }`}
      >
        <div
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transformOrigin: "center center",
            transition: isDragging ? "none" : "transform 0.08s ease-out",
          }}
          dangerouslySetInnerHTML={{ __html: svgContent }}
          className="drop-shadow-2xl"
        />
      </div>
    </div>
  );
}
