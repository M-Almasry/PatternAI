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
  let offsetX = 30;

  pieces.forEach((piece) => {
    // Piece group with translation
    piecesSvg += `
      <g id="${piece.id}" transform="translate(${offsetX}, 25)">
        <!-- Outer Cut Path -->
        ${
          visibility.cutLines
            ? `<path d="${piece.cutOutline}" fill="#ffffff" stroke="#1c1917" stroke-width="2.5" stroke-linejoin="round" />`
            : ""
        }

        <!-- Grainline (Line & Arrows with dedicated stroke, Badge with clean text) -->
        ${
          visibility.grainline && piece.grainline
            ? `
            <g class="grainline">
              <!-- Arrows and central line -->
              <g stroke="#0d9488" stroke-width="1.8">
                <line x1="${piece.grainline.start.x}" y1="${piece.grainline.start.y}" x2="${piece.grainline.end.x}" y2="${piece.grainline.end.y}" stroke-dasharray="8 4" />
                <polyline points="${piece.grainline.start.x - 6},${piece.grainline.start.y + 12} ${piece.grainline.start.x},${piece.grainline.start.y} ${piece.grainline.start.x + 6},${piece.grainline.start.y + 12}" fill="none" stroke-width="2" />
                <polyline points="${piece.grainline.end.x - 6},${piece.grainline.end.y - 12} ${piece.grainline.end.x},${piece.grainline.end.y} ${piece.grainline.end.x + 6},${piece.grainline.end.y - 12}" fill="none" stroke-width="2" />
              </g>
              
              <!-- Grainline Pill Label (Explicit stroke="none" for clean crisp font) -->
              <g transform="translate(${piece.grainline.start.x}, ${(piece.grainline.start.y + piece.grainline.end.y) / 2})" stroke="none">
                <rect x="-95" y="-14" width="190" height="28" rx="14" fill="#ffffff" stroke="#0d9488" stroke-width="1.5" />
                <text x="0" y="5" fill="#0f766e" font-size="12" font-weight="800" text-anchor="middle" stroke="none" font-family="system-ui, Tajawal, sans-serif">اتجاه النسيج (Grainline)</text>
              </g>
            </g>
          `
            : ""
        }

        <!-- Piece Name & Protected Internal Labels -->
        ${
          visibility.labels
            ? `
            <g class="labels" font-family="system-ui, Tajawal, sans-serif" stroke="none">
              <!-- Centered Piece Title Badge -->
              <g transform="translate(${Math.max(piece.widthMm / 2, 130)}, 40)">
                <rect x="-140" y="-16" width="280" height="32" rx="16" fill="#ffffff" stroke="#0f766e" stroke-width="1.8" />
                <text x="0" y="5" font-size="12.5" font-weight="900" fill="#0f766e" text-anchor="middle" stroke="none">${piece.name}</text>
              </g>

              <!-- Additional Inner Labels -->
              ${(piece.labels || [])
                .map((lbl) => {
                  const transform = lbl.rotation
                    ? `transform="rotate(${lbl.rotation} ${lbl.x} ${lbl.y})"`
                    : "";
                  return `
                    <g ${transform} stroke="none">
                      <rect x="${lbl.x - 90}" y="${lbl.y - 12}" width="180" height="24" rx="12" fill="#fafaf9" fill-opacity="0.9" stroke="#e7e5e4" stroke-width="1" />
                      <text x="${lbl.x}" y="${lbl.y + 4}" font-size="${lbl.fontSize || 11.5}" font-weight="700" fill="#1c1917" text-anchor="middle" stroke="none">
                        ${lbl.text}
                      </text>
                    </g>
                  `;
                })
                .join("")}
            </g>
          `
            : ""
        }
      </g>
    `;

    offsetX += piece.widthMm + 50;
  });

  // 5x5 cm Calibration Square (50x50 mm)
  const calibrationBoxSvg = visibility.calibrationBox
    ? `
    <g id="calibration-square" transform="translate(40, ${totalHeightMm - 90})">
      <rect x="0" y="0" width="50" height="50" fill="#fffbeb" stroke="#d97706" stroke-width="2" stroke-dasharray="4 2" rx="4" />
      <g stroke="none" font-family="system-ui, Tajawal, sans-serif">
        <text x="25" y="18" font-size="8.5" font-weight="bold" fill="#78350f" text-anchor="middle" stroke="none">مربع معايرة</text>
        <text x="25" y="32" font-size="11" font-weight="black" fill="#d97706" text-anchor="middle" stroke="none">5 × 5 سم</text>
        <text x="25" y="44" font-size="7" fill="#78350f" text-anchor="middle" stroke="none">تأكد بالمسطرة</text>
      </g>
    </g>
  `
    : "";

  return `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${totalWidthMm} ${totalHeightMm}"
      width="${totalWidthMm}"
      height="${totalHeightMm}"
      style="background-color: transparent;"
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
