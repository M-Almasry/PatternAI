import type { PatternDraft, SvgLayerVisibility } from "../types";

export function renderPatternSvg(
  draft: PatternDraft,
  visibility: SvgLayerVisibility = {
    cutLines: true,
    seamAllowance: true,
    grainline: true,
    darts: true,
    labels: true,
    dimensions: false,
    grid: true,
    calibrationBox: true,
  }
): string {
  const { pieces } = draft;

  const startOffsetX = 40;
  const pieceGap = 60;
  const startOffsetY = 30;

  // Calculate actual total required width & height dynamically to guarantee 0% clipping
  let accumulatedWidth = startOffsetX;
  let maxPieceHeight = 600;

  pieces.forEach((p) => {
    accumulatedWidth += p.widthMm + pieceGap;
    if (p.heightMm > maxPieceHeight) {
      maxPieceHeight = p.heightMm;
    }
  });
  accumulatedWidth += 20; // right padding margin

  const svgWidth = Math.max(draft.totalWidthMm || 1200, accumulatedWidth);
  const svgHeight = Math.max(draft.totalHeightMm || 1200, maxPieceHeight + startOffsetY + 130);

  let piecesSvg = "";
  let offsetX = startOffsetX;

  pieces.forEach((piece) => {
    // 1. Separate Edge / Alignment labels from General piece info to eliminate collision
    const edgeLabels = (piece.labels || []).filter((lbl) => {
      return (
        lbl.rotation === 90 ||
        lbl.text.includes("ثنية") ||
        lbl.text.includes("سحاب") ||
        lbl.text.includes("Notch") ||
        lbl.text.includes("Front") ||
        lbl.text.includes("Back")
      );
    });

    const infoLabels = (piece.labels || []).filter((lbl) => {
      return !edgeLabels.includes(lbl);
    });

    // Geometric Center for the Piece Info Card
    const cardCenterX = piece.widthMm * 0.5;
    const cardCenterY = Math.min(Math.max(piece.heightMm * 0.38, 140), piece.heightMm - 140);

    const widthCm = (piece.widthMm / 10).toFixed(1);
    const heightCm = (piece.heightMm / 10).toFixed(1);

    // Card height calculation based on items
    const cardHeight = 80 + infoLabels.length * 18;
    const cardWidth = Math.min(Math.max(piece.widthMm * 0.72, 250), 330);

    // Piece group with translation
    piecesSvg += `
      <g id="${piece.id}" transform="translate(${offsetX}, ${startOffsetY})">
        <!-- Outer Cut Path (Black Line for Scissors) -->
        ${
          visibility.cutLines
            ? `<path d="${piece.cutOutline}" fill="#ffffff" stroke="#1c1917" stroke-width="2.5" stroke-linejoin="round" />`
            : ""
        }

        <!-- Grainline (Clean Technical Arrow - Never Collides with Text) -->
        ${
          visibility.grainline && piece.grainline
            ? `
            <g class="grainline">
              <!-- Double arrow line -->
              <g stroke="#0d9488" stroke-width="1.8">
                <line x1="${piece.grainline.start.x}" y1="${piece.grainline.start.y}" x2="${piece.grainline.end.x}" y2="${piece.grainline.end.y}" stroke-dasharray="10 5" />
                <polyline points="${piece.grainline.start.x - 6},${piece.grainline.start.y + 12} ${piece.grainline.start.x},${piece.grainline.start.y} ${piece.grainline.start.x + 6},${piece.grainline.start.y + 12}" fill="none" stroke-width="2" />
                <polyline points="${piece.grainline.end.x - 6},${piece.grainline.end.y - 12} ${piece.grainline.end.x},${piece.grainline.end.y} ${piece.grainline.end.x + 6},${piece.grainline.end.y - 12}" fill="none" stroke-width="2" />
              </g>
              
              <!-- Subtle Top Indicator (Placed neatly at the start of grainline) -->
              <g transform="translate(${piece.grainline.start.x}, ${piece.grainline.start.y + 22})" stroke="none" font-family="system-ui, Tajawal, sans-serif">
                <text x="8" y="0" fill="#0f766e" font-size="11" font-weight="800" text-anchor="start" stroke="none">اتجاه النسيج ↑</text>
              </g>
            </g>
          `
            : ""
        }

        <!-- Optional Architectural Dimension Lines Layer (أبعاد الأضلاع بالسنتيمتر) -->
        ${
          visibility.dimensions
            ? `
            <g class="dimension-lines" stroke="#4338ca" stroke-width="1" font-family="system-ui, Tajawal, sans-serif">
              <!-- Top Segment Width Dimension Callout -->
              <g transform="translate(${piece.widthMm / 2}, 18)">
                <line x1="${-piece.widthMm * 0.35}" y1="0" x2="${piece.widthMm * 0.35}" y2="0" stroke-dasharray="3 2" />
                <polyline points="${-piece.widthMm * 0.35 + 5},-3 ${-piece.widthMm * 0.35},0 ${-piece.widthMm * 0.35 + 5},3" fill="none" />
                <polyline points="${piece.widthMm * 0.35 - 5},-3 ${piece.widthMm * 0.35},0 ${piece.widthMm * 0.35 - 5},3" fill="none" />
                <rect x="-35" y="-9" width="70" height="18" rx="6" fill="#eef2ff" stroke="#c7d2fe" stroke-width="0.8" />
                <text x="0" y="3.5" font-size="9.5" font-weight="bold" fill="#3730a3" text-anchor="middle" stroke="none">عرض: ${widthCm} سم</text>
              </g>

              <!-- Side Height Dimension Callout -->
              <g transform="translate(${piece.widthMm - 14}, ${piece.heightMm / 2})">
                <line x1="0" y1="${-piece.heightMm * 0.35}" x2="0" y2="${piece.heightMm * 0.35}" stroke-dasharray="3 2" />
                <polyline points="-3,${-piece.heightMm * 0.35 + 5} 0,${-piece.heightMm * 0.35} 3,${-piece.heightMm * 0.35 + 5}" fill="none" />
                <polyline points="-3,${piece.heightMm * 0.35 - 5} 0,${piece.heightMm * 0.35} 3,${piece.heightMm * 0.35 - 5}" fill="none" />
                <rect x="-35" y="-9" width="70" height="18" rx="6" fill="#eef2ff" stroke="#c7d2fe" stroke-width="0.8" />
                <text x="0" y="3.5" font-size="9.5" font-weight="bold" fill="#3730a3" text-anchor="middle" stroke="none">طول: ${heightCm} سم</text>
              </g>
            </g>
          `
            : ""
        }

        <!-- Unified Atelier Piece Info Card (Zero-Collision Box) -->
        ${
          visibility.labels
            ? `
            <g class="piece-info-card" transform="translate(${cardCenterX}, ${cardCenterY})" stroke="none" font-family="system-ui, Tajawal, sans-serif">
              <!-- Background Card -->
              <rect
                x="${-cardWidth / 2}"
                y="${-cardHeight / 2}"
                width="${cardWidth}"
                height="${cardHeight}"
                rx="14"
                fill="#ffffff"
                fill-opacity="0.97"
                stroke="#0f766e"
                stroke-width="1.5"
              />
              
              <!-- Header: Piece Title & Cut Count -->
              <text x="0" y="${-cardHeight / 2 + 22}" font-size="12.5" font-weight="900" fill="#0f766e" text-anchor="middle" stroke="none">
                ${piece.name}
              </text>
              
              <!-- Subtitle: Cut Count & Seam Allowance -->
              <text x="0" y="${-cardHeight / 2 + 39}" font-size="10.5" font-weight="700" fill="#57534e" text-anchor="middle" stroke="none">
                ${piece.cutCount ? `قص: ${piece.cutCount} قطع` : "قص: 1"} • سماح الخياطة: ${draft.seamAllowanceMm || 15} مم
              </text>

              <!-- Dimension summary line inside card for master tailors -->
              <text x="0" y="${-cardHeight / 2 + 55}" font-size="9.5" font-weight="bold" fill="#4338ca" text-anchor="middle" stroke="none">
                📏 الأبعاد: ${widthCm} × ${heightCm} سم
              </text>

              <!-- Additional Detailed Lines -->
              ${infoLabels
                .map((lbl, idx) => {
                  const yPos = -cardHeight / 2 + 73 + idx * 17;
                  return `
                    <text x="0" y="${yPos}" font-size="10" font-weight="600" fill="#292524" text-anchor="middle" stroke="none">
                      ${lbl.text}
                    </text>
                  `;
                })
                .join("")}
            </g>

            <!-- Dedicated Safe Edge Seam & Notch Labels -->
            <g class="edge-labels" stroke="none" font-family="system-ui, Tajawal, sans-serif">
              ${edgeLabels
                .map((lbl) => {
                  const safeX = Math.max(lbl.x, 38);
                  const transform = lbl.rotation
                    ? `transform="rotate(${lbl.rotation} ${safeX} ${lbl.y})"`
                    : "";
                  return `
                    <g ${transform} stroke="none">
                      <rect x="${safeX - 65}" y="${lbl.y - 10}" width="130" height="20" rx="10" fill="#f0fdfa" fill-opacity="0.9" stroke="#99f6e4" stroke-width="0.8" />
                      <text x="${safeX}" y="${lbl.y + 3.5}" font-size="10" font-weight="800" fill="#0f766e" text-anchor="middle" stroke="none">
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

    offsetX += piece.widthMm + pieceGap;
  });

  // 5x5 cm Calibration Square (50x50 mm)
  const calibrationBoxSvg = visibility.calibrationBox
    ? `
    <g id="calibration-square" transform="translate(40, ${svgHeight - 85})">
      <rect x="0" y="0" width="50" height="50" fill="#fffbeb" stroke="#d97706" stroke-width="2" stroke-dasharray="4 2" rx="6" />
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
      viewBox="0 0 ${svgWidth} ${svgHeight}"
      width="${svgWidth}"
      height="${svgHeight}"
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
