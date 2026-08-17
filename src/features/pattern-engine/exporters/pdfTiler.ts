import type { PatternDraft, TilingGrid, PaperSize, PdfExportOptions } from "../types";
import { renderPatternSvg } from "./svgRenderer";

export const PAPER_DIMENSIONS: Record<PaperSize, { widthMm: number; heightMm: number }> = {
  A4: { widthMm: 210, heightMm: 297 },
  A3: { widthMm: 297, heightMm: 420 },
  A0: { widthMm: 841, heightMm: 1189 },
  Letter: { widthMm: 215.9, heightMm: 279.4 },
};

/**
 * Creates a focused draft containing only the selected pieces and adjusts bounding dimensions accordingly
 */
export function createFilteredDraft(draft?: PatternDraft, selectedPieceIds?: string[]): PatternDraft {
  if (!draft || !draft.pieces || !Array.isArray(draft.pieces)) {
    return (
      draft || {
        id: "empty-draft",
        title: "مسودة فارغة",
        garmentType: "a-line-dress",
        totalWidthMm: 1200,
        totalHeightMm: 1200,
        pieces: [],
        seamAllowanceMm: 15,
        createdDate: new Date().toISOString(),
        measurementsSummary: { unit: "cm" },
      }
    );
  }

  if (!selectedPieceIds || selectedPieceIds.length === 0 || selectedPieceIds.length === draft.pieces.length) {
    return draft;
  }

  const filteredPieces = draft.pieces.filter((p) => selectedPieceIds.includes(p.id));
  if (filteredPieces.length === 0) return draft;

  const startOffsetX = 40;
  const pieceGap = 60;
  let totalW = startOffsetX;
  let maxH = 500;

  filteredPieces.forEach((p) => {
    totalW += (p.widthMm || 400) + pieceGap;
    if ((p.heightMm || 400) > maxH) maxH = p.heightMm;
  });

  return {
    ...draft,
    pieces: filteredPieces,
    totalWidthMm: totalW + 20,
    totalHeightMm: maxH + 140,
  };
}

export function calculateTilingGrid(
  totalWidthMm: number,
  totalHeightMm: number,
  paperSize: PaperSize = "A4",
  marginMm = 10
): TilingGrid {
  const paper = PAPER_DIMENSIONS[paperSize] || PAPER_DIMENSIONS.A4;
  const printableWidthMm = Math.max(10, paper.widthMm - marginMm * 2);
  const printableHeightMm = Math.max(10, paper.heightMm - marginMm * 2);

  const columns = Math.max(1, Math.ceil((totalWidthMm || 1000) / printableWidthMm));
  const rows = Math.max(1, Math.ceil((totalHeightMm || 1000) / printableHeightMm));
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
 * Calculates the exact tiling grid for a specific set of selected pieces
 */
export function calculatePiecesTilingGrid(
  draft?: PatternDraft,
  selectedPieceIds?: string[],
  paperSize: PaperSize = "A4",
  marginMm = 10
): TilingGrid {
  const filtered = createFilteredDraft(draft, selectedPieceIds);
  return calculateTilingGrid(filtered.totalWidthMm, filtered.totalHeightMm, paperSize, marginMm);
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
  const targetDraft = createFilteredDraft(draft, options.selectedPieceIds);

  const fullSvg = renderPatternSvg(targetDraft, {
    cutLines: true,
    seamAllowance: true,
    grainline: true,
    darts: true,
    labels: true,
    dimensions: false,
    grid: false,
    calibrationBox: options.includeCalibrationBox ?? true,
    annotations: false,
  });

  const rowLetters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
  const rowLabel = rowLetters[rowIndex] || `R${rowIndex + 1}`;
  const colLabel = `${colIndex + 1}`;
  const cellId = `${rowLabel}${colLabel}`;
  const pageIndex = rowIndex * grid.columns + colIndex + 1;

  const { pageWidthMm, pageHeightMm, printableWidthMm, printableHeightMm, marginMm } = grid;

  const viewX = colIndex * printableWidthMm - marginMm;
  const viewY = rowIndex * printableHeightMm - marginMm;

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

      <!-- Tiling & Margins Overlay -->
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
        <g stroke="#0f766e" stroke-width="0.75">
          <path d="M ${colIndex * printableWidthMm - 4} ${rowIndex * printableHeightMm} L ${colIndex * printableWidthMm + 4} ${rowIndex * printableHeightMm} M ${colIndex * printableWidthMm} ${rowIndex * printableHeightMm - 4} L ${colIndex * printableWidthMm} ${rowIndex * printableHeightMm + 4}" />
          <path d="M ${(colIndex + 1) * printableWidthMm - 4} ${rowIndex * printableHeightMm} L ${(colIndex + 1) * printableWidthMm + 4} ${rowIndex * printableHeightMm} M ${(colIndex + 1) * printableWidthMm} ${rowIndex * printableHeightMm - 4} L ${(colIndex + 1) * printableWidthMm} ${rowIndex * printableHeightMm + 4}" />
          <path d="M ${colIndex * printableWidthMm - 4} ${(rowIndex + 1) * printableHeightMm} L ${colIndex * printableWidthMm + 4} ${(rowIndex + 1) * printableHeightMm} M ${colIndex * printableWidthMm} ${(rowIndex + 1) * printableHeightMm - 4} L ${colIndex * printableWidthMm} ${(rowIndex + 1) * printableHeightMm + 4}" />
          <path d="M ${(colIndex + 1) * printableWidthMm - 4} ${(rowIndex + 1) * printableHeightMm} L ${(colIndex + 1) * printableWidthMm + 4} ${(rowIndex + 1) * printableHeightMm} M ${(colIndex + 1) * printableWidthMm} ${(rowIndex + 1) * printableHeightMm - 4} L ${(colIndex + 1) * printableWidthMm} ${(rowIndex + 1) * printableHeightMm + 4}" />
        </g>

        <!-- Right Assembly Cut Line -->
        ${
          hasRightNeighbor
            ? `
          <g>
            <line
              x1="${(colIndex + 1) * printableWidthMm}"
              y1="${rowIndex * printableHeightMm}"
              x2="${(colIndex + 1) * printableWidthMm}"
              y2="${(rowIndex + 1) * printableHeightMm}"
              stroke="#cbd5e1"
              stroke-width="0.5"
            />
            <text
              x="${(colIndex + 1) * printableWidthMm - 2}"
              y="${rowIndex * printableHeightMm + printableHeightMm / 2}"
              font-size="6"
              font-family="system-ui, Tajawal, sans-serif"
              fill="#94a3b8"
              text-anchor="end"
              transform="rotate(-90 ${(colIndex + 1) * printableWidthMm - 2} ${rowIndex * printableHeightMm + printableHeightMm / 2})"
            >
              ✂️ الصق مع ${rowLabel}${colIndex + 2}
            </text>
          </g>
        `
            : ""
        }

        <!-- Bottom Assembly Cut Line -->
        ${
          hasBottomNeighbor
            ? `
          <g>
            <line
              x1="${colIndex * printableWidthMm}"
              y1="${(rowIndex + 1) * printableHeightMm}"
              x2="${(colIndex + 1) * printableWidthMm}"
              y2="${(rowIndex + 1) * printableHeightMm}"
              stroke="#cbd5e1"
              stroke-width="0.5"
            />
            <text
              x="${colIndex * printableWidthMm + printableWidthMm / 2}"
              y="${(rowIndex + 1) * printableHeightMm - 2}"
              font-size="6"
              font-family="system-ui, Tajawal, sans-serif"
              fill="#94a3b8"
              text-anchor="middle"
            >
              ✂️ الصق مع ${rowLetters[rowIndex + 1] || `R${rowIndex + 2}`}${colLabel}
            </text>
          </g>
        `
            : ""
        }

        <!-- Tile Header Badge -->
        <g
          transform="translate(${colIndex * printableWidthMm + 12}, ${rowIndex * printableHeightMm + 10})"
          font-family="system-ui, Tajawal, sans-serif"
        >
          <rect
            x="-4"
            y="-6"
            width="90"
            height="18"
            rx="4"
            fill="#ffffff"
            fill-opacity="0.92"
            stroke="#0f766e"
            stroke-width="0.8"
          />
          <text x="0" y="6" font-size="8" font-weight="900" fill="#0f766e">
            PatternAI • [ ${cellId} ] • ص ${pageIndex}/${grid.totalPages}
          </text>
        </g>

        <!-- Garment & Scale Footer Callout -->
        <g
          transform="translate(${colIndex * printableWidthMm + printableWidthMm / 2}, ${(rowIndex + 1) * printableHeightMm - 5})"
          font-family="system-ui, Tajawal, sans-serif"
          text-anchor="middle"
        >
          <text font-size="6.5" fill="#64748b" font-weight="bold">
            ${targetDraft.title} • مقياس 100% حقيقي (${grid.paperSize})
          </text>
        </g>
      </g>
    </svg>
  `.trim();
}

export async function svgToImageDataUrl(
  svgString: string,
  widthMm: number,
  heightMm: number,
  scale = 2.0
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      resolve("");
      return;
    }

    const cleanSvgString = svgString.replace(/\r?\n|\r/g, " ").trim();

    const canvas = document.createElement("canvas");
    const dpi = 25.4;
    const canvasWidth = Math.round((widthMm / dpi) * 96 * scale);
    const canvasHeight = Math.round((heightMm / dpi) * 96 * scale);

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("Could not get 2d context for canvas"));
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
 * Generates the full printable PDF containing 100% scale tiled pages for selected or all pieces
 */
export async function generateTiledPdf(
  draft: PatternDraft,
  options: Partial<PdfExportOptions> = {}
): Promise<{ save: (filename: string) => void }> {
  const { jsPDF } = await import("jspdf");

  const targetDraft = createFilteredDraft(draft, options.selectedPieceIds);
  const paperSize: PaperSize = options.paperSize || "A4";
  const marginMm = options.marginMm ?? 10;
  const paper = PAPER_DIMENSIONS[paperSize];

  const grid = calculateTilingGrid(targetDraft.totalWidthMm, targetDraft.totalHeightMm, paperSize, marginMm);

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

      const tileSvg = generateTileSvg(targetDraft, c, r, grid, options);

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

export const generateTiledPdfForPieces = (
  draft: PatternDraft,
  pieceIds: string[],
  options: Partial<PdfExportOptions> = {}
) => generateTiledPdf(draft, { ...options, selectedPieceIds: pieceIds });

/**
 * Triggers Browser Print directly with styled pages
 */
export function printDirectlyFromBrowser(
  draft: PatternDraft,
  paperSize: PaperSize = "A4",
  marginMm = 10,
  selectedPieceIds?: string[]
) {
  if (typeof window === "undefined") return;

  const targetDraft = createFilteredDraft(draft, selectedPieceIds);
  const grid = calculateTilingGrid(targetDraft.totalWidthMm, targetDraft.totalHeightMm, paperSize, marginMm);

  const tilesHtml: string[] = [];
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.columns; c++) {
      const tileSvg = generateTileSvg(targetDraft, c, r, grid, { selectedPieceIds });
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
      <title>طباعة بترون ${targetDraft.title} - PatternAI</title>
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
          ${targetDraft.title} (${grid.totalPages} صفحات ${paperSize})
        </div>
      </div>
      ${tilesHtml.join("")}
    </body>
    </html>
  `);
  printWindow.document.close();
}
