import type { PatternDraft, SvgLayerVisibility } from "../types";

export function renderPatternSvg(
  draft: PatternDraft,
  visibility: SvgLayerVisibility = {
    cutLines: true,
    seamAllowance: true,
    grainline: true,
    darts: true,
    labels: true,
    grid: true,
    calibrationBox: true,
  }
): string {
  const { totalWidthMm, totalHeightMm, pieces } = draft;

  let piecesSvg = "";
  let offsetX = 20;

  pieces.forEach((piece) => {
    // Piece group with translation
    piecesSvg += `
      <g id="${piece.id}" transform="translate(${offsetX}, 20)">
        <!-- Outer Cut Path -->
        ${
          visibility.cutLines
            ? `<path d="${piece.cutOutline}" fill="#ffffff" stroke="#1c1917" stroke-width="2.2" stroke-linejoin="round" />`
            : ""
        }

        <!-- Grainline -->
        ${
          visibility.grainline && piece.grainline
            ? `
            <g class="grainline" stroke="#0f766e" stroke-width="1.8">
              <!-- Double arrow line -->
              <line x1="${piece.grainline.start.x}" y1="${piece.grainline.start.y}" x2="${piece.grainline.end.x}" y2="${piece.grainline.end.y}" />
              <polyline points="${piece.grainline.start.x - 4},${piece.grainline.start.y + 10} ${piece.grainline.start.x},${piece.grainline.start.y} ${piece.grainline.start.x + 4},${piece.grainline.start.y + 10}" fill="none" />
              <polyline points="${piece.grainline.end.x - 4},${piece.grainline.end.y - 10} ${piece.grainline.end.x},${piece.grainline.end.y} ${piece.grainline.end.x + 4},${piece.grainline.end.y - 10}" fill="none" />
              <text x="${piece.grainline.start.x + 8}" y="${(piece.grainline.start.y + piece.grainline.end.y) / 2}" fill="#0f766e" font-size="10" font-weight="bold" font-family="sans-serif">اتجاه النسيج (Grainline)</text>
            </g>
          `
            : ""
        }

        <!-- Piece Name & Labels -->
        ${
          visibility.labels
            ? `
            <g class="labels" font-family="system-ui, Tajawal, sans-serif" text-anchor="start">
              <text x="50" y="50" font-size="16" font-weight="bold" fill="#1c1917">${piece.name}</text>
              ${(piece.labels || [])
                .map((lbl) => {
                  const transform = lbl.rotation ? `transform="rotate(${lbl.rotation} ${lbl.x} ${lbl.y})"` : "";
                  return `<text x="${lbl.x}" y="${lbl.y}" font-size="${lbl.fontSize || 12}" font-weight="600" fill="#57534e" ${transform}>${lbl.text}</text>`;
                })
                .join("")}
            </g>
          `
            : ""
        }
      </g>
    `;

    offsetX += piece.widthMm + 40;
  });

  // 5x5 cm Calibration Square (50x50 mm)
  const calibrationBoxSvg = visibility.calibrationBox
    ? `
    <g id="calibration-square" transform="translate(30, ${totalHeightMm - 80})">
      <rect x="0" y="0" width="50" height="50" fill="#fffbeb" stroke="#d97706" stroke-width="2" stroke-dasharray="4 2" />
      <text x="25" y="20" font-size="9" font-weight="bold" fill="#78350f" text-anchor="middle" font-family="sans-serif">مربع معايرة</text>
      <text x="25" y="32" font-size="11" font-weight="black" fill="#d97706" text-anchor="middle" font-family="sans-serif">5 × 5 سم</text>
      <text x="25" y="44" font-size="7" fill="#78350f" text-anchor="middle" font-family="sans-serif">تأكد بالمسطرة بعد الطباعة</text>
    </g>
  `
    : "";

  return `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${totalWidthMm} ${totalHeightMm}"
      width="${totalWidthMm}mm"
      height="${totalHeightMm}mm"
      style="background-color: #fafaf9;"
    >
      <defs>
        <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
          <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#e7e5e4" stroke-width="1" />
          <path d="M 10 0 L 0 0 0 10 M 20 0 L 0 0 0 20 M 30 0 L 0 0 0 30 M 40 0 L 0 0 0 40 M 50 0 L 0 0 0 50 M 60 0 L 0 0 0 60 M 70 0 L 0 0 0 70 M 80 0 L 0 0 0 80 M 90 0 L 0 0 0 90" fill="none" stroke="#f5f5f4" stroke-width="0.5" />
        </pattern>
      </defs>

      <!-- Background Grid -->
      ${visibility.grid ? `<rect width="100%" height="100%" fill="url(#grid)" />` : ""}

      <!-- Pattern Pieces -->
      ${piecesSvg}

      <!-- Calibration Square -->
      ${calibrationBoxSvg}
    </svg>
  `.trim();
}
