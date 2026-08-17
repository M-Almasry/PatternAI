import { jsPDF } from "jspdf";
import type { PatternDraft, TilingGrid, PaperSize, PdfExportOptions } from "../types";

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
  const totalPages = columns * rows;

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

export async function generateTiledPdf(
  draft: PatternDraft,
  options: Partial<PdfExportOptions> = {}
): Promise<jsPDF> {
  const paperSize: PaperSize = options.paperSize || "A4";
  const marginMm = options.marginMm ?? 10;
  const paper = PAPER_DIMENSIONS[paperSize];

  const grid = calculateTilingGrid(draft.totalWidthMm, draft.totalHeightMm, paperSize, marginMm);

  // Initialize jsPDF with mm units
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [paper.widthMm, paper.heightMm],
  });

  const rowLetters = ["A", "B", "C", "D", "E", "F", "G", "H"];

  let pageIndex = 0;

  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.columns; c++) {
      if (pageIndex > 0) {
        doc.addPage([paper.widthMm, paper.heightMm], "portrait");
      }

      pageIndex++;
      const rowLabel = rowLetters[r] || `R${r + 1}`;
      const colLabel = `${c + 1}`;
      const cellId = `${rowLabel}${colLabel}`;

      // 1. Draw Page Boundary / Cut Frame
      doc.setDrawColor(200, 200, 200);
      doc.setLineDashPattern([2, 2], 0);
      doc.rect(marginMm, marginMm, grid.printableWidthMm, grid.printableHeightMm);

      // 2. Corner Alignment Marks (+)
      doc.setDrawColor(15, 118, 110); // Teal
      doc.setLineDashPattern([], 0);
      doc.setLineWidth(0.4);

      // Top Left (+)
      doc.line(marginMm - 4, marginMm, marginMm + 4, marginMm);
      doc.line(marginMm, marginMm - 4, marginMm, marginMm + 4);

      // Top Right (+)
      const trX = marginMm + grid.printableWidthMm;
      doc.line(trX - 4, marginMm, trX + 4, marginMm);
      doc.line(trX, marginMm - 4, trX, marginMm + 4);

      // Bottom Left (+)
      const blY = marginMm + grid.printableHeightMm;
      doc.line(marginMm - 4, blY, marginMm + 4, blY);
      doc.line(marginMm, blY - 4, marginMm, blY + 4);

      // Bottom Right (+)
      doc.line(trX - 4, blY, trX + 4, blY);
      doc.line(trX, blY - 4, trX, blY + 4);

      // 3. Header Title on Tile
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(28, 25, 23);
      doc.text(
        `PatternAI - ${draft.title} | Page ${pageIndex}/${grid.totalPages} [${cellId}]`,
        marginMm + 5,
        marginMm + 6
      );

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(120, 113, 108);
      doc.text(
        `Row: ${rowLabel}, Col: ${colLabel} | Scale: 100% (Do NOT fit to page)`,
        marginMm + 5,
        marginMm + 10
      );

      // 4. Calibration Square on Page 1
      if (pageIndex === 1 && (options.includeCalibrationBox ?? true)) {
        const calX = marginMm + 10;
        const calY = marginMm + 20;

        doc.setDrawColor(217, 119, 6); // Amber
        doc.setFillColor(254, 243, 199);
        doc.rect(calX, calY, 50, 50, "FD");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(180, 83, 9);
        doc.text("TEST 5 x 5 cm", calX + 25, calY + 22, { align: "center" });

        doc.setFontSize(7);
        doc.setTextColor(120, 53, 15);
        doc.text("Measure with ruler", calX + 25, calY + 32, { align: "center" });
        doc.text("Verify 100% Print Scale", calX + 25, calY + 38, { align: "center" });
      }

      doc.setFontSize(8);
      doc.setTextColor(15, 118, 110);
      doc.text(`[Tile Content ${cellId}]`, marginMm + 15, marginMm + grid.printableHeightMm - 10);
    }
  }

  return doc;
}
