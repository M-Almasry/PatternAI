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

  const columns = Math.ceil(totalWidthMm / printableWidthMm);
  const rows = Math.ceil(totalHeightMm / printableHeightMm);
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
 * Generates an SVG string sliced specifically for a single tile (page)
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

  const rowLetters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  const rowLabel = rowLetters[rowIndex] || `R${rowIndex + 1}`;
  const colLabel = `${colIndex + 1}`;
  const cellId = `${rowLabel}${colLabel}`;
  const pageIndex = rowIndex * grid.columns + colIndex + 1;

  const offsetX = colIndex * grid.printableWidthMm;
  const offsetY = rowIndex * grid.printableHeightMm;

  const { pageWidthMm, pageHeightMm, printableWidthMm, printableHeightMm, marginMm } = grid;
  const isPageOne = pageIndex === 1;

  return `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${pageWidthMm} ${pageHeightMm}"
      width="${pageWidthMm}mm"
      height="${pageHeightMm}mm"
      style="background: #ffffff;"
    >
      <!-- Printable Page Margin Border -->
      <rect
        x="${marginMm}"
        y="${marginMm}"
        width="${printableWidthMm}"
        height="${printableHeightMm}"
        fill="none"
        stroke="#cbd5e1"
        stroke-width="0.3"
        stroke-dasharray="2,2"
      />

      <!-- Corner Alignment Crosshairs (+) -->
      <g stroke="#0f766e" stroke-width="0.5">
        <!-- Top Left -->
        <line x1="${marginMm - 4}" y1="${marginMm}" x2="${marginMm + 4}" y2="${marginMm}" />
        <line x1="${marginMm}" y1="${marginMm - 4}" x2="${marginMm}" y2="${marginMm + 4}" />
        <!-- Top Right -->
        <line x1="${marginMm + printableWidthMm - 4}" y1="${marginMm}" x2="${marginMm + printableWidthMm + 4}" y2="${marginMm}" />
        <line x1="${marginMm + printableWidthMm}" y1="${marginMm - 4}" x2="${marginMm + printableWidthMm}" y2="${marginMm + 4}" />
        <!-- Bottom Left -->
        <line x1="${marginMm - 4}" y1="${marginMm + printableHeightMm}" x2="${marginMm + 4}" y2="${marginMm + printableHeightMm}" />
        <line x1="${marginMm}" y1="${marginMm + printableHeightMm - 4}" x2="${marginMm}" y2="${marginMm + printableHeightMm + 4}" />
        <!-- Bottom Right -->
        <line x1="${marginMm + printableWidthMm - 4}" y1="${marginMm + printableHeightMm}" x2="${marginMm + printableWidthMm + 4}" y2="${marginMm + printableHeightMm}" />
        <line x1="${marginMm + printableWidthMm}" y1="${marginMm + printableHeightMm - 4}" x2="${marginMm + printableWidthMm}" y2="${marginMm + printableHeightMm + 4}" />
      </g>

      <!-- Page Header Tile Info -->
      <g font-family="Tajawal, system-ui, sans-serif" fill="#1c1917">
        <text x="${marginMm + 5}" y="${marginMm + 5}" font-size="3.5" font-weight="bold">
          PatternAI • ${draft.title} • صفحة ${pageIndex} من ${grid.totalPages} [${cellId}]
        </text>
        <text x="${marginMm + 5}" y="${marginMm + 9}" font-size="2.6" fill="#64748b">
          صف: ${rowLabel} ، عمود: ${colLabel} | مقياس الطباعة: 100% (تأكدي من عدم اختيار Fit to Page)
        </text>
      </g>

      <!-- Clipped Pattern Content for this Tile -->
      <g transform="translate(${marginMm}, ${marginMm})">
        <clipPath id="tile-clip-${cellId}">
          <rect x="0" y="0" width="${printableWidthMm}" height="${printableHeightMm}" />
        </clipPath>

        <g clip-path="url(#tile-clip-${cellId})" transform="translate(${-offsetX}, ${-offsetY})">
          ${fullSvg.replace(/<svg[^>]*>/, "").replace(/<\/svg>/, "")}
        </g>
      </g>

      <!-- Test 5x5 cm Calibration Square on Page 1 -->
      ${
        isPageOne && (options.includeCalibrationBox ?? true)
          ? `
          <g transform="translate(${marginMm + 4}, ${marginMm + 14})">
            <rect x="0" y="0" width="50" height="50" fill="#fffbeb" stroke="#d97706" stroke-width="0.8" stroke-dasharray="3,1.5" />
            <text x="25" y="20" font-size="3.5" font-weight="bold" fill="#92400e" text-anchor="middle" font-family="sans-serif">مربع معايرة</text>
            <text x="25" y="30" font-size="5" font-weight="black" fill="#b45309" text-anchor="middle" font-family="sans-serif">5 × 5 سم</text>
            <text x="25" y="40" font-size="2.4" fill="#92400e" text-anchor="middle" font-family="sans-serif">قيسي بالمسطرة للتأكد</text>
          </g>
        `
          : ""
      }
    </svg>
  `.trim();
}

/**
 * Converts SVG to an HTML Image and draws onto Canvas at 300 DPI for ultra-sharp PDF generation
 */
async function svgToImageDataUrl(svgString: string, widthMm: number, heightMm: number): Promise<string> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return "";
  }

  return new Promise((resolve, reject) => {
    const scaleFactor = 4;
    const pxPerMm = 3.7795275591;
    const canvasWidth = Math.round(widthMm * pxPerMm * scaleFactor);
    const canvasHeight = Math.round(heightMm * pxPerMm * scaleFactor);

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

    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.95));
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

/**
 * Generates the full printable A4 PDF containing high-resolution rasterized vector tiles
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
 * Triggers Browser Print directly with styled A4 pages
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
