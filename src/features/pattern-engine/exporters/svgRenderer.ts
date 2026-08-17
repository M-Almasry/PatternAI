import type { PatternDraft, PatternPiece, SvgLayerVisibility, PatternAnnotation } from "../types";

export const DEFAULT_VISIBILITY: SvgLayerVisibility = {
  cutLines: true,
  seamAllowance: true,
  grainline: true,
  darts: true,
  labels: true,
  dimensions: false,
  grid: true,
  calibrationBox: true,
  annotations: true,
};

/**
 * Calculates optimal paper size that fits a piece on a single sheet without tiling
 */
export function getRecommendedSingleSheetPaper(widthMm: number, heightMm: number): {
  paperSize: "A4" | "A3" | "A0";
  fitsSingleSheet: boolean;
  totalPagesA4: number;
} {
  const margin = 15;
  const w = widthMm + margin * 2;
  const h = heightMm + margin * 2;

  const fitsA4 = (w <= 190 && h <= 277) || (w <= 277 && h <= 190);
  const fitsA3 = (w <= 277 && h <= 400) || (w <= 400 && h <= 277);
  const fitsA0 = (w <= 820 && h <= 1160) || (w <= 1160 && h <= 820);

  const printableW = 190;
  const printableH = 277;
  const cols = Math.max(1, Math.ceil(widthMm / printableW));
  const rows = Math.max(1, Math.ceil(heightMm / printableH));
  const totalPagesA4 = cols * rows;

  if (fitsA4) return { paperSize: "A4", fitsSingleSheet: true, totalPagesA4: 1 };
  if (fitsA3) return { paperSize: "A3", fitsSingleSheet: true, totalPagesA4 };
  if (fitsA0) return { paperSize: "A0", fitsSingleSheet: true, totalPagesA4 };
  return { paperSize: "A0", fitsSingleSheet: false, totalPagesA4 };
}

/**
 * Renders an isolated SVG for a single pattern piece with clean architectural typography
 */
export function renderSinglePieceSvg(
  piece: PatternPiece,
  visibility: SvgLayerVisibility = DEFAULT_VISIBILITY,
  seamAllowanceMm = 15
): string {
  const margin = 40;
  const headerSpace = 45;
  const svgWidth = piece.widthMm + margin * 2;
  const svgHeight = piece.heightMm + margin * 2 + headerSpace;

  const widthCm = (piece.widthMm / 10).toFixed(1);
  const heightCm = (piece.heightMm / 10).toFixed(1);
  const headerWidth = Math.min(Math.max(piece.widthMm * 0.95, 240), 380);

  return `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${svgWidth} ${svgHeight}"
      width="${svgWidth}mm"
      height="${svgHeight}mm"
      style="background-color: #ffffff;"
    >
      <!-- Piece Technical Header (Centered perfectly above piece) -->
      ${
        visibility.labels
          ? `
        <g transform="translate(${svgWidth / 2}, ${margin - 12})" font-family="system-ui, Tajawal, sans-serif">
          <rect
            x="${-headerWidth / 2}"
            y="-14"
            width="${headerWidth}"
            height="28"
            rx="7"
            fill="#f0fdfa"
            stroke="#0f766e"
            stroke-width="1.2"
          />
          <text
            x="0"
            y="1"
            font-size="11"
            font-weight="800"
            fill="#0f766e"
            text-anchor="middle"
            dominant-baseline="central"
          >
            ${piece.name} • ${widthCm}×${heightCm} سم • قص ${piece.cutCount} • سماح ${seamAllowanceMm} مم
          </text>
        </g>
      `
          : ""
      }

      <g id="${piece.id}" transform="translate(${margin}, ${margin + headerSpace})">
        <!-- Outer Cut Path -->
        ${
          visibility.cutLines
            ? `<path d="${piece.cutOutline}" fill="#ffffff" stroke="#1c1917" stroke-width="2.2" stroke-linejoin="round" />`
            : ""
        }

        <!-- Grainline (Delicate Arrow) -->
        ${
          visibility.grainline && piece.grainline
            ? `
            <g class="grainline" opacity="0.95">
              <g stroke="#0d9488" stroke-width="1.6">
                <line x1="${piece.grainline.start.x}" y1="${piece.grainline.start.y}" x2="${piece.grainline.end.x}" y2="${piece.grainline.end.y}" stroke-dasharray="8 4" />
                <polyline points="${piece.grainline.start.x - 5},${piece.grainline.start.y + 10} ${piece.grainline.start.x},${piece.grainline.start.y} ${piece.grainline.start.x + 5},${piece.grainline.start.y + 10}" fill="none" stroke-width="1.8" />
                <polyline points="${piece.grainline.end.x - 5},${piece.grainline.end.y - 10} ${piece.grainline.end.x},${piece.grainline.end.y} ${piece.grainline.end.x + 5},${piece.grainline.end.y - 10}" fill="none" stroke-width="1.8" />
              </g>
              <g transform="translate(${piece.grainline.start.x}, ${(piece.grainline.start.y + piece.grainline.end.y) / 2})" stroke="none" font-family="system-ui, Tajawal, sans-serif">
                <rect x="-42" y="-10" width="84" height="20" rx="4" fill="#ffffff" fill-opacity="0.9" stroke="#0d9488" stroke-width="0.8" />
                <text x="0" y="1" fill="#0f766e" font-size="9.5" font-weight="800" text-anchor="middle" dominant-baseline="central">اتجاه النسيج ↑</text>
              </g>
            </g>
          `
            : ""
        }

        <!-- Darts -->
        ${
          visibility.darts && piece.darts && piece.darts.length > 0
            ? piece.darts
                .map(
                  (d) => `<path d="${d}" fill="#fafaf9" stroke="#d97706" stroke-width="1.5" stroke-dasharray="5 3" />`
                )
                .join("")
            : ""
        }
      </g>

      <!-- 5x5 cm Calibration Square -->
      ${
        visibility.calibrationBox
          ? `
        <g id="calibration-square" transform="translate(${margin}, ${svgHeight - 65})">
          <rect x="0" y="0" width="50" height="50" fill="#fffbeb" stroke="#d97706" stroke-width="1.5" stroke-dasharray="4 2" rx="4" />
          <g stroke="none" font-family="system-ui, Tajawal, sans-serif">
            <text x="25" y="18" font-size="8" font-weight="bold" fill="#78350f" text-anchor="middle">معايرة</text>
            <text x="25" y="32" font-size="10" font-weight="black" fill="#d97706" text-anchor="middle">5 × 5 سم</text>
            <text x="25" y="44" font-size="7" fill="#78350f" text-anchor="middle">100% Scale</text>
          </g>
        </g>
      `
          : ""
      }
    </svg>
  `.trim();
}

/**
 * Renders the clean CAD workspace with non-obstructive headers and centered draggable text annotations
 */
export function renderPatternSvg(
  draft: PatternDraft,
  visibility: SvgLayerVisibility = DEFAULT_VISIBILITY,
  selectedAnnotationId?: string | null
): string {
  const { pieces } = draft;

  const startOffsetX = 60;
  const pieceGap = 80;
  const startOffsetY = 65;

  let accumulatedWidth = startOffsetX;
  let maxPieceHeight = 600;

  pieces.forEach((p) => {
    accumulatedWidth += p.widthMm + pieceGap;
    if (p.heightMm > maxPieceHeight) maxPieceHeight = p.heightMm;
  });

  const svgWidth = Math.max(draft.totalWidthMm || 1200, accumulatedWidth + 40);
  const svgHeight = Math.max(draft.totalHeightMm || 1200, maxPieceHeight + startOffsetY + 160);

  let piecesSvg = "";
  let offsetX = startOffsetX;

  pieces.forEach((piece, idx) => {
    const curX = offsetX;
    const curY = startOffsetY;

    const widthCm = (piece.widthMm / 10).toFixed(1);
    const heightCm = (piece.heightMm / 10).toFixed(1);
    const pieceNumber = idx + 1;
    const headerWidth = Math.min(Math.max(piece.widthMm * 0.95, 220), 340);
    const cleanPieceName = piece.name.split(" - ")[1] || piece.name.split(" (")[0] || piece.name;

    piecesSvg += `
      <g
        id="${piece.id}"
        class="pattern-piece-group"
        data-piece-id="${piece.id}"
        transform="translate(${curX}, ${curY})"
      >
        <!-- Sleek Architectural Header Tab (Centered perfectly above the piece) -->
        ${
          visibility.labels
            ? `
          <g class="piece-header-tab" transform="translate(${piece.widthMm / 2}, -24)" font-family="system-ui, Tajawal, sans-serif">
            <!-- Header Pill Background -->
            <rect
              x="${-headerWidth / 2}"
              y="-14"
              width="${headerWidth}"
              height="28"
              rx="8"
              fill="#ffffff"
              stroke="#0f766e"
              stroke-width="1.5"
            />
            <!-- Centered Unified Piece Info Text -->
            <text
              x="0"
              y="1"
              font-size="11"
              font-weight="800"
              fill="#0f766e"
              text-anchor="middle"
              dominant-baseline="central"
            >
              [ ${pieceNumber} ] ${cleanPieceName} • ${widthCm}×${heightCm} سم • قص ${piece.cutCount}
            </text>
          </g>
        `
            : ""
        }

        <!-- Outer Cut Path (The actual sewing pattern line - crisp and unobstructed) -->
        ${
          visibility.cutLines
            ? `<path d="${piece.cutOutline}" fill="#ffffff" stroke="#1c1917" stroke-width="2.2" stroke-linejoin="round" />`
            : ""
        }

        <!-- Grainline (Delicate Arrow) -->
        ${
          visibility.grainline && piece.grainline
            ? `
            <g class="grainline" opacity="0.95">
              <g stroke="#0d9488" stroke-width="1.6">
                <line x1="${piece.grainline.start.x}" y1="${piece.grainline.start.y}" x2="${piece.grainline.end.x}" y2="${piece.grainline.end.y}" stroke-dasharray="8 4" />
                <polyline points="${piece.grainline.start.x - 5},${piece.grainline.start.y + 10} ${piece.grainline.start.x},${piece.grainline.start.y} ${piece.grainline.start.x + 5},${piece.grainline.start.y + 10}" fill="none" stroke-width="1.8" />
                <polyline points="${piece.grainline.end.x - 5},${piece.grainline.end.y - 10} ${piece.grainline.end.x},${piece.grainline.end.y} ${piece.grainline.end.x + 5},${piece.grainline.end.y - 10}" fill="none" stroke-width="1.8" />
              </g>
              <g transform="translate(${piece.grainline.start.x}, ${(piece.grainline.start.y + piece.grainline.end.y) / 2})" stroke="none" font-family="system-ui, Tajawal, sans-serif">
                <rect x="-42" y="-10" width="84" height="20" rx="4" fill="#ffffff" fill-opacity="0.92" stroke="#0d9488" stroke-width="0.8" />
                <text x="0" y="1" fill="#0f766e" font-size="9.5" font-weight="800" text-anchor="middle" dominant-baseline="central">اتجاه النسيج ↑</text>
              </g>
            </g>
          `
            : ""
        }

        <!-- Darts -->
        ${
          visibility.darts && piece.darts && piece.darts.length > 0
            ? piece.darts
                .map(
                  (d) => `<path d="${d}" fill="#fafaf9" stroke="#d97706" stroke-width="1.5" stroke-dasharray="5 3" />`
                )
                .join("")
            : ""
        }

        <!-- Dimension Lines (Optional, subtle blue architectural lines) -->
        ${
          visibility.dimensions
            ? `
            <g class="dimension-lines" stroke="#3b82f6" stroke-width="0.8" font-family="system-ui, Tajawal, sans-serif" opacity="0.8">
              <g transform="translate(${piece.widthMm / 2}, 14)">
                <line x1="${-piece.widthMm * 0.35}" y1="0" x2="${piece.widthMm * 0.35}" y2="0" stroke-dasharray="3 2" />
                <text x="0" y="-4" font-size="9" font-weight="bold" fill="#1d4ed8" text-anchor="middle" stroke="none">${widthCm} سم</text>
              </g>
              <g transform="translate(${piece.widthMm - 10}, ${piece.heightMm / 2})">
                <line x1="0" y1="${-piece.heightMm * 0.35}" x2="0" y2="${piece.heightMm * 0.35}" stroke-dasharray="3 2" />
                <text x="8" y="3" font-size="9" font-weight="bold" fill="#1d4ed8" text-anchor="start" stroke="none">${heightCm} سم</text>
              </g>
            </g>
          `
            : ""
        }
      </g>
    `;

    offsetX += piece.widthMm + pieceGap;
  });

  // Custom User Annotations & Text Notes (Centered mathematically inside background box)
  let annotationsSvg = "";
  if (visibility.annotations !== false && draft.annotations && draft.annotations.length > 0) {
    annotationsSvg = draft.annotations
      .map((ann: PatternAnnotation) => {
        const isSelected = selectedAnnotationId === ann.id;
        const fontSize = ann.fontSize || 14;
        const isBold = ann.fontWeight === "bold" || ann.fontWeight === "black";
        const weightVal = isBold ? "800" : "500";

        let textColor = "#1c1917";
        let borderColor = "#cbd5e1";
        let bgColor = "#ffffff";

        if (ann.color === "teal") {
          textColor = "#0f766e";
          borderColor = "#0f766e";
          bgColor = "#f0fdfa";
        } else if (ann.color === "amber") {
          textColor = "#b45309";
          borderColor = "#d97706";
          bgColor = "#fffbeb";
        } else if (ann.color === "rose") {
          textColor = "#be123c";
          borderColor = "#e11d48";
          bgColor = "#fff1f2";
        } else if (ann.color === "blue") {
          textColor = "#1d4ed8";
          borderColor = "#2563eb";
          bgColor = "#eff6ff";
        } else if (ann.color === "stone") {
          textColor = "#44403c";
          borderColor = "#78716c";
          bgColor = "#f5f5f4";
        }

        // Accurate width calculation for Arabic & English strings
        const charWidth = fontSize * 0.75;
        const boxWidth = Math.max(ann.text.length * charWidth + 28, 75);
        const boxHeight = fontSize + 16;

        return `
        <g
          id="annotation-${ann.id}"
          class="annotation-item"
          data-annotation-id="${ann.id}"
          transform="translate(${ann.xMm}, ${ann.yMm})"
          font-family="system-ui, Tajawal, sans-serif"
          style="cursor: pointer;"
        >
          <!-- Selected Highlight Glow Box -->
          ${
            isSelected
              ? `<rect x="${-boxWidth / 2 - 4}" y="${-boxHeight / 2 - 4}" width="${boxWidth + 8}" height="${boxHeight + 8}" rx="8" fill="none" stroke="#0284c7" stroke-width="2" stroke-dasharray="4 3" />`
              : ""
          }

          <!-- Note Box Container (Centered at (0, 0)) -->
          <rect
            x="${-boxWidth / 2}"
            y="${-boxHeight / 2}"
            width="${boxWidth}"
            height="${boxHeight}"
            rx="6"
            fill="${bgColor}"
            stroke="${isSelected ? "#0284c7" : borderColor}"
            stroke-width="${isSelected ? "2" : "1.2"}"
          />

          <!-- Text content (Mathematically Centered at (0, 0)) -->
          <text
            x="0"
            y="1"
            font-size="${fontSize}"
            font-weight="${weightVal}"
            fill="${textColor}"
            text-anchor="middle"
            dominant-baseline="central"
          >
            ${ann.text}
          </text>
        </g>
      `;
      })
      .join("");
  }

  // 5x5 cm Calibration Square (placed neatly at bottom corner)
  const calibrationBoxSvg = visibility.calibrationBox
    ? `
    <g id="calibration-square" transform="translate(40, ${svgHeight - 75})">
      <rect x="0" y="0" width="50" height="50" fill="#fffbeb" stroke="#d97706" stroke-width="1.5" stroke-dasharray="4 2" rx="4" />
      <g stroke="none" font-family="system-ui, Tajawal, sans-serif">
        <text x="25" y="18" font-size="8" font-weight="bold" fill="#78350f" text-anchor="middle">مربع معايرة</text>
        <text x="25" y="32" font-size="10" font-weight="black" fill="#d97706" text-anchor="middle">5 × 5 سم</text>
        <text x="25" y="44" font-size="7" fill="#78350f" text-anchor="middle">100% Scale</text>
      </g>
    </g>
  `
    : "";

  return `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${svgWidth} ${svgHeight}"
      width="${svgWidth}"
      height="${svgHeight}"
      style="background-color: transparent;"
    >
      <defs>
        <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
          <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#e7e5e4" stroke-width="0.8" />
          <path d="M 10 0 L 0 0 0 10 M 20 0 L 0 0 0 20 M 30 0 L 0 0 0 30 M 40 0 L 0 0 0 40 M 50 0 L 0 0 0 50 M 60 0 L 0 0 0 60 M 70 0 L 0 0 0 70 M 80 0 L 0 0 0 80 M 90 0 L 0 0 0 90" fill="none" stroke="#f5f5f4" stroke-width="0.4" />
        </pattern>
      </defs>

      <!-- Background Grid -->
      ${visibility.grid ? `<rect width="100%" height="100%" fill="url(#grid)" />` : ""}

      <!-- Pattern Pieces with clean centered headers -->
      ${piecesSvg}

      <!-- Annotations & Text Notes Layer (Centered Boxes) -->
      ${annotationsSvg}

      <!-- Calibration Square -->
      ${calibrationBoxSvg}
    </svg>
  `.trim();
}
