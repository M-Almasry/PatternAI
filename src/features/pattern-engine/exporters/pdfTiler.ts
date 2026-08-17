import type { PatternDraft, TilingGrid, PaperSize, PdfExportOptions } from "../types";
import { renderPatternSvg } from "./svgRenderer";

export const PAPER_DIMENSIONS: Record<PaperSize, { widthMm: number; heightMm: number }> = {
  A4: { widthMm: 210, heightMm: 297 },
  A3: { widthMm: 297, heightMm: 420 },
  A0: { widthMm: 841, heightMm: 1189 },
  Letter: { widthMm: 215.9, heightMm: 279.4 },
};

export function calculateTilingGrid(
  totalWidthMm: number,
  totalHeightMm: number,
  paperSize: PaperSize = "A4",
  marginMm = 10
): TilingGrid {
  const paper = PAPER_DIMENSIONS[paperSize];
  const printableWidthMm = paper.widthMm - marginMm * 2;
  const printableHeightMm = paper.heightMm - marginMm * 2;

  const columns = Math.max(1, Math.ceil(totalWidthMm / printableWidthMm));
  const rows = Math.max(1, Math.ceil(totalHeightMm / printableHeightMm));
  const totalPages = Math.max(1, columns * rows);

  return {
    paperSize,
    pageWidthMm: paper.widthMm,
    pageHeightMm: paper.heightMm,
    printableWidthMm,
    printableHeightMm,
    marginMm,
    columns,
    rows,
    totalPages,
  };
}

/**
 * Generates an SVG string sliced specifically for a single tile (page) with zero clipping errors
 */
export function generateTileSvg(
  draft: PatternDraft,
  colIndex: number,
  rowIndex: number,
  grid: TilingGrid,
  options: Partial<PdfExportOptions> = {}
): string {
  const fullSvg = renderPatternSvg(draft, {
    cutLines: true,
    seamAllowance: true,
    grainline: true,
    darts: true,
    labels: true,
    grid: false,
    calibrationBox: options.includeCalibrationBox ?? true,
  });

  const rowLetters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
  const rowLabel = rowLetters[rowIndex] || `R${rowIndex + 1}`;
  const colLabel = `${colIndex + 1}`;
  const cellId = `${rowLabel}${colLabel}`;
  const pageIndex = rowIndex * grid.columns + colIndex + 1;

  const { pageWidthMm, pageHeightMm, printableWidthMm, printableHeightMm, marginMm } = grid;
  const isPageOne = pageIndex === 1;

  // ViewBox window mathematically calculated to match 1:1 printable tile
  const viewX = colIndex * printableWidthMm - marginMm;
  const viewY = rowIndex * printableHeightMm - marginMm;

  // Assembly guide helpers
  const hasRightNeighbor = colIndex < grid.columns - 1;
  const hasBottomNeighbor = rowIndex < grid.rows - 1;

  return `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="${viewX} ${viewY} ${pageWidthMm} ${pageHeightMm}"
      width="${pageWidthMm}mm"
      height="${pageHeightMm}mm"
      style="background: #ffffff;"
    >
      <!-- Background Pattern Content at 1:1 True Scale -->
      ${fullSvg.replace(/<svg[^>]*>/, "").replace(/<\/svg>/, "")}

      <!-- Tiling & Margins Overlay (Drawn in Tile Window Coordinates) -->
      <g>
        <!-- Printable Margin Boundary -->
        <rect
          x="${colIndex * printableWidthMm}"
          y="${rowIndex * printableHeightMm}"
          width="${printableWidthMm}"
          height="${printableHeightMm}"
          fill="none"
          stroke="#94a3b8"
          stroke-width="0.35"
          stroke-dasharray="3,2"
        />

        <!-- 4 Corner Alignment Crosshairs (+) -->
        <g stroke="#0f766e" stroke-width="0.6">
          <!-- Top Left -->
          <line x1="${colIndex * printableWidthMm - 4}" y1="${rowIndex * printableHeightMm}" x2="${colIndex * printableWidthMm + 4}" y2="${rowIndex * printableHeightMm}" />
          <line x1="${colIndex * printableWidthMm}" y1="${rowIndex * printableHeightMm - 4}" x2="${colIndex * printableWidthMm}" y2="${rowIndex * printableHeightMm + 4}" />
          
          <!-- Top Right -->
          <line x1="${(colIndex + 1) * printableWidthMm - 4}" y1="${rowIndex * printableHeightMm}" x2="${(colIndex + 1) * printableWidthMm + 4}" y2="${rowIndex * printableHeightMm}" />
          <line x1="${(colIndex + 1) * printableWidthMm}" y1="${rowIndex * printableHeightMm - 4}" x2="${(colIndex + 1) * printableWidthMm}" y2="${rowIndex * printableHeightMm + 4}" />
          
          <!-- Bottom Left -->
          <line x1="${colIndex * printableWidthMm - 4}" y1="${(rowIndex + 1) * printableHeightMm}" x2="${colIndex * printableWidthMm + 4}" y2="${(rowIndex + 1) * printableHeightMm}" />
          <line x1="${colIndex * printableWidthMm}" y1="${(rowIndex + 1) * printableHeightMm - 4}" x2="${colIndex * printableWidthMm}" y2="${(rowIndex + 1) * printableHeightMm + 4}" />
          
          <!-- Bottom Right -->
          <line x1="${(colIndex + 1) * printableWidthMm - 4}" y1="${(rowIndex + 1) * printableHeightMm}" x2="${(colIndex + 1) * printableWidthMm + 4}" y2="${(rowIndex + 1) * printableHeightMm}" />
          <line x1="${(colIndex + 1) * printableWidthMm}" y1="${(rowIndex + 1) * printableHeightMm - 4}" x2="${(colIndex + 1) * printableWidthMm}" y2="${(rowIndex + 1) * printableHeightMm + 4}" />
        </g>

        <!-- Page Header Info Badge -->
        <g transform="translate(${colIndex * printableWidthMm + 4}, ${rowIndex * printableHeightMm + 4})" font-family="system-ui, Tajawal, sans-serif">
          <rect x="0" y="0" width="130" height="15" rx="3" fill="#ffffff" fill-opacity="0.95" stroke="#cbd5e1" stroke-width="0.3" />
          <text x="4" y="6.5" font-size="3.2" font-weight="900" fill="#0f766e">
            PatternAI • ${draft.title} • صفحة ${pageIndex}/${grid.totalPages} [${cellId}]
          </text>
          <text x="4" y="11.5" font-size="2.4" font-weight="600" fill="#64748b">
            صف: ${rowLabel} ، عمود: ${colLabel} | مقياس الطباعة: 100% Actual Size
          </text>
        </g>

        <!-- Right Assembly Guide Arrow -->
        ${
          hasRightNeighbor
            ? `
            <g transform="translate(${(colIndex + 1) * printableWidthMm - 2}, ${rowIndex * printableHeightMm + printableHeightMm / 2})" font-family="system-ui, Tajawal, sans-serif" fill="#0f766e">
              <text x="-3" y="1" font-size="2.6" font-weight="bold" text-anchor="end">ألصقي مع [${rowLabel}${colIndex + 2}] ←</text>
            </g>
          `
            : ""
        }

        <!-- Bottom Assembly Guide Arrow -->
        ${
          hasBottomNeighbor
            ? `
            <g transform="translate(${colIndex * printableWidthMm + printableWidthMm / 2}, ${(rowIndex + 1) * printableHeightMm - 3})" font-family="system-ui, Tajawal, sans-serif" fill="#0f766e">
              <text x="0" y="0" font-size="2.6" font-weight="bold" text-anchor="middle">↓ ألصقي مع [${rowLetters[rowIndex + 1] || "R"}${colLabel}]</text>
            </g>
          `
            : ""
        }

        <!-- 5x5 cm Calibration Square on Page 1 -->
        ${
          isPageOne && (options.includeCalibrationBox ?? true)
            ? `
            <g transform="translate(${colIndex * printableWidthMm + 4}, ${rowIndex * printableHeightMm + 24})" font-family="system-ui, Tajawal, sans-serif">
              <rect x="0" y="0" width="50" height="50" fill="#fffbeb" fill-opacity="0.95" stroke="#d97706" stroke-width="0.8" stroke-dasharray="3,1.5" rx="3" />
              <text x="25" y="18" font-size="3.5" font-weight="bold" fill="#92400e" text-anchor="middle">مربع معايرة</text>
              <text x="25" y="28" font-size="5" font-weight="black" fill="#b45309" text-anchor="middle">5 × 5 سم</text>
              <text x="25" y="38" font-size="2.4" fill="#92400e" text-anchor="middle">قيسي بالمسطرة للتأكد</text>
            </g>
          `
            : ""
        }
      </g>
    </svg>
  `.trim();
}

/**
 * Converts SVG to an HTML Image and draws onto Canvas at 300 DPI for ultra-sharp PDF generation
 */
async function svgToImageDataUrl(
  svgString: string,
  widthMm: number,
  heightMm: number
): Promise<string> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return "";
  }

  return new Promise((resolve, reject) => {
    const scaleFactor = 3.5; // High resolution 300+ DPI
    const pxPerMm = 3.7795275591;
    const canvasWidth = Math.round(widthMm * pxPerMm * scaleFactor);
    const canvasHeight = Math.round(heightMm * pxPerMm * scaleFactor);

    // Normalize SVG string to have explicit pixel dimensions for clean browser rasterization
    const cleanSvgString = svgString
      .replace(/width="[^"]*"/, `width="${canvasWidth}"`)
      .replace(/height="[^"]*"/, `height="${canvasHeight}"`);

    const canvas = document.createElement("canvas");
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("Failed to get 2D canvas context"));
      return;
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const blob = new Blob([cleanSvgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.94));
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

/**
 * Generates the full printable PDF containing 100% scale tiled pages
 */
export async function generateTiledPdf(
  draft: PatternDraft,
  options: Partial<PdfExportOptions> = {}
): Promise<{ save: (filename: string) => void }> {
  const { jsPDF } = await import("jspdf");

  const paperSize: PaperSize = options.paperSize || "A4";
  const marginMm = options.marginMm ?? 10;
  const paper = PAPER_DIMENSIONS[paperSize];

  const grid = calculateTilingGrid(draft.totalWidthMm, draft.totalHeightMm, paperSize, marginMm);

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [paper.widthMm, paper.heightMm],
  });

  let pageIndex = 0;

  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.columns; c++) {
      if (pageIndex > 0) {
        doc.addPage([paper.widthMm, paper.heightMm], "portrait");
      }

      pageIndex++;

      // Generate SVG for this specific tile
      const tileSvg = generateTileSvg(draft, c, r, grid, options);

      try {
        const imgData = await svgToImageDataUrl(tileSvg, paper.widthMm, paper.heightMm);
        if (imgData) {
          doc.addImage(imgData, "JPEG", 0, 0, paper.widthMm, paper.heightMm, undefined, "FAST");
        } else {
          doc.setDrawColor(200, 200, 200);
          doc.rect(marginMm, marginMm, grid.printableWidthMm, grid.printableHeightMm);
        }
      } catch (err) {
        console.warn("Falling back to basic draw for tile:", err);
        doc.setDrawColor(200, 200, 200);
        doc.rect(marginMm, marginMm, grid.printableWidthMm, grid.printableHeightMm);
      }
    }
  }

  return doc;
}

/**
 * Triggers Browser Print directly with styled pages
 */
export function printDirectlyFromBrowser(draft: PatternDraft, paperSize: PaperSize = "A4", marginMm = 10) {
  if (typeof window === "undefined") return;

  const grid = calculateTilingGrid(draft.totalWidthMm, draft.totalHeightMm, paperSize, marginMm);

  const tilesHtml: string[] = [];
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.columns; c++) {
      const tileSvg = generateTileSvg(draft, c, r, grid);
      tilesHtml.push(`
        <div class="print-page">
          ${tileSvg}
        </div>
      `);
    }
  }

  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    alert("يرجى السماح بالنوافذ المنبثقة للطباعة المباشرة");
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
      <meta charset="utf-8">
      <title>طباعة بترون ${draft.title} - PatternAI</title>
      <style>
        @page {
          size: ${paperSize} portrait;
          margin: 0;
        }
        body {
          margin: 0;
          padding: 0;
          background: #f1f5f9;
          font-family: system-ui, sans-serif;
        }
        .print-page {
          width: ${grid.pageWidthMm}mm;
          height: ${grid.pageHeightMm}mm;
          page-break-after: always;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
          margin: 10px auto;
        }
        @media print {
          body { background: transparent; }
          .print-page {
            box-shadow: none;
            margin: 0;
            width: 100vw;
            height: 100vh;
          }
          .no-print { display: none !important; }
        }
      </style>
    </head>
    <body>
      <div class="no-print" style="position: sticky; top: 0; background: #0f766e; color: #fff; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; z-index: 9999;">
        <div>
          <button onclick="window.print()" style="background: #d97706; color: white; border: none; padding: 10px 20px; font-weight: bold; border-radius: 8px; cursor: pointer; font-size: 16px;">
            🖨️ طباعة الآن (Print)
          </button>
          <span style="margin-right: 15px; font-size: 13px;">تأكدي من اختيار مقياس 100% أو Actual Size في خيارات الطابعة</span>
        </div>
        <div style="font-weight: bold;">
          ${draft.title} (${grid.totalPages} صفحات ${paperSize})
        </div>
      </div>
      ${tilesHtml.join("")}
    </body>
    </html>
  `);
  printWindow.document.close();
}
