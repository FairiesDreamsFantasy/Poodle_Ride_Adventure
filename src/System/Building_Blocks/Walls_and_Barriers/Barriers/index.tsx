/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Walls_and_Barriers/Barriers/index.tsx
 *
 * Canonical Architectural Barriers & Crafted Feature Walls Building Block.
 * Houses:
 *  - Rhino Ramp Safety Barrier (L-shaped brass-framed barrier with diamond-pattern
 *    black rhino savanna mural + collision physics)
 *  - Perimeter Glass Barriers (Sky Foyer / Mezzanine 7-foot brass-railed glass panels
 *    + West archway opening + perimeter collision physics)
 *  - Rainbow Striped Walls (equal 7-stripe richness across SD, HD, and UHD)
 *  - Cellar Ramp Exterior Wall (blue-and-black triangular motif + 20x20 ft square mirror)
 */

import {
  BuildingBlockBarrierAI,
  RHINO_RAMP_BARRIER_SEGMENTS,
  PERIMETER_GLASS_BARRIER_SEGMENTS,
  BarrierSegmentSpec,
} from '@/src/System/AI/In-Game/Category/Building_Blocks/Walls_and_Barriers';
import { LightingCondition } from '@/src/System/AI/In-Game/Category/Building_Blocks/Tiles';
import { getCachedLocalLinearGradient } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

export type RampBarrier = BarrierSegmentSpec;
export type BarrierSegment = BarrierSegmentSpec;

export const RHINO_BARRIER: readonly RampBarrier[] = RHINO_RAMP_BARRIER_SEGMENTS;
export const GLASS_BARRIER: readonly BarrierSegment[] = PERIMETER_GLASS_BARRIER_SEGMENTS;

export const RAINBOW_WALL_COLORS: readonly string[] = [
  '#ff0000',
  '#ff7f00',
  '#ffff00',
  '#00ff00',
  '#0000ff',
  '#4b0082',
  '#8b00ff',
];

export function isCollidingWithRampBarrier(
  x: number,
  y: number,
  nextX: number,
  nextY: number,
  isClassicMode: boolean
): string | null {
  return BuildingBlockBarrierAI.evaluateRhinoRampBarrierCollision(x, y, nextX, nextY, isClassicMode);
}

export function isCollidingWithGlassBarrier(
  x: number,
  y: number,
  nextX: number,
  nextY: number
): string | null {
  return BuildingBlockBarrierAI.evaluatePerimeterGlassBarrierCollision(x, y, nextX, nextY);
}

/**
 * Draws the procedural black rhinoceros silhouette inside a golden diamond savanna emblem
 * (Kenya / South Africa / Ethiopia landscape motif) — zero raw emoji placeholders.
 */
function drawRhinoDiamondEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  lighting: LightingCondition
): void {
  const half = size * 0.5;
  ctx.save();
  ctx.translate(cx, cy);

  // Diamond savanna medallion
  ctx.beginPath();
  ctx.moveTo(0, -half);
  ctx.lineTo(half, 0);
  ctx.lineTo(0, half);
  ctx.lineTo(-half, 0);
  ctx.closePath();
  ctx.fillStyle = lighting === 'Night' ? '#2c251c' : '#d9a441';
  ctx.fill();
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = Math.max(1.5, size * 0.06);
  ctx.stroke();

  // Savanna horizon grass strip inside diamond
  ctx.save();
  ctx.clip();
  ctx.fillStyle = lighting === 'Night' ? '#1c2b1a' : '#3f6212';
  ctx.fillRect(-half, half * 0.18, size, half);

  // Procedural black rhino profile silhouette (torso, legs, lowered head, twin horns)
  const r = size * 0.24;
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  // Torso
  ctx.ellipse(-r * 0.1, r * 0.1, r * 0.85, r * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head
  ctx.beginPath();
  ctx.ellipse(r * 0.82, r * 0.05, r * 0.42, r * 0.3, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Legs
  ctx.fillRect(-r * 0.72, r * 0.32, r * 0.28, r * 0.48);
  ctx.fillRect(-r * 0.28, r * 0.32, r * 0.26, r * 0.48);
  ctx.fillRect(r * 0.24, r * 0.32, r * 0.28, r * 0.48);
  // Iconic twin black rhino horns
  ctx.fillStyle = '#e5e7eb';
  ctx.beginPath();
  ctx.moveTo(r * 1.05, -r * 0.08);
  ctx.lineTo(r * 1.32, -r * 0.44);
  ctx.lineTo(r * 1.22, r * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(r * 0.86, -r * 0.12);
  ctx.lineTo(r * 1.0, -r * 0.34);
  ctx.lineTo(r * 1.02, -r * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Renders the L-shaped Rhino Ramp Safety Barrier with brass rails and diamond savanna rhino mural.
 */
export function drawRhinoBarrier(
  ctx: CanvasRenderingContext2D,
  walkwayWidth: number,
  gridSize: number,
  lighting: LightingCondition = 'Day'
): void {
  ctx.save();
  const safeGrid = Math.max(1, gridSize);
  const barrierX = walkwayWidth * (1 / 36);
  const barrierY = walkwayWidth * (992 / safeGrid);
  const barrierEndX = walkwayWidth * (8 / 36);
  const barrierEndY = walkwayWidth * (772 / safeGrid);

  // Dark decorative barrier backing panels
  ctx.fillStyle = lighting === 'Night' ? 'rgba(15, 23, 42, 0.78)' : 'rgba(24, 24, 27, 0.65)';
  ctx.fillRect(barrierX, barrierY - 10, Math.max(12, barrierEndX - barrierX), 20);
  ctx.fillRect(barrierEndX - 10, barrierEndY, 20, Math.max(16, barrierY - barrierEndY));

  // Brass structural rail framing
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(barrierX, barrierY);
  ctx.lineTo(barrierEndX, barrierY);
  ctx.lineTo(barrierEndX, barrierEndY);
  ctx.stroke();

  // Procedural diamond-pattern black rhino emblem
  drawRhinoDiamondEmblem(
    ctx,
    barrierEndX,
    (barrierY + barrierEndY) * 0.5,
    Math.max(18, Math.min(34, Math.abs(barrierY - barrierEndY) * 0.45)),
    lighting
  );
  ctx.restore();
}

/**
 * Renders a perspective view of the Rhino Safety Barrier beside the Floor Foyer ramp opening.
 */
export function drawRhinoBarrierPerspective(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  lighting: LightingCondition
): void {
  ctx.save();
  ctx.fillStyle = lighting === 'Night' ? '#1c1917' : '#292524';
  ctx.fillRect(x, y, width, height);

  // Repeating golden diamond lattice
  const cols = Math.max(2, Math.min(5, Math.floor(width / Math.max(24, height * 0.75))));
  const cellW = width / cols;
  for (let i = 0; i < cols; i++) {
    drawRhinoDiamondEmblem(
      ctx,
      x + (i + 0.5) * cellW,
      y + height * 0.5,
      Math.min(cellW * 0.78, height * 0.78),
      lighting
    );
  }

  // Brass top and bottom handrails
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, width, height);
  ctx.restore();
}

/**
 * Renders a compact 2-D perimeter glass barrier rectangle (used by ObstacleRenderer & 2-D views).
 */
export function drawGlassBarrier(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  walkwayWidth: number
): void {
  ctx.save();
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(walkwayWidth, walkwayWidth, width - 2 * walkwayWidth, height - 2 * walkwayWidth);
  ctx.fillStyle = 'rgba(173, 216, 230, 0.1)';
  ctx.fillRect(walkwayWidth, walkwayWidth, width - 2 * walkwayWidth, height - 2 * walkwayWidth);
  ctx.restore();
}

/**
 * Renders the Sky Foyer / Mezzanine 7-foot brass-railed Perimeter Glass Barriers
 * with crisp reflections and the West archway opening (Y=1320..1340).
 */
export function drawPerimeterGlassBarriers(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  walkwayWidth: number,
  lighting: LightingCondition,
  barrierHeightPx: number = 70
): void {
  const x1 = walkwayWidth;
  const y1 = walkwayWidth;
  const x2 = width - walkwayWidth;
  const y2 = height - walkwayWidth;
  const glassFill =
    lighting === 'Night'
      ? 'rgba(120, 185, 235, 0.08)'
      : lighting === 'Evening'
      ? 'rgba(165, 212, 240, 0.09)'
      : 'rgba(173, 216, 230, 0.12)';
  const reflectionFill = lighting === 'Night' ? 'rgba(200, 225, 255, 0.09)' : 'rgba(255, 255, 255, 0.16)';

  ctx.save();
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;

  // North Perimeter Glass Barrier
  ctx.fillStyle = glassFill;
  ctx.fillRect(x1, y1 - barrierHeightPx, x2 - x1, barrierHeightPx);
  ctx.strokeRect(x1, y1 - barrierHeightPx, x2 - x1, barrierHeightPx);
  ctx.fillStyle = reflectionFill;
  ctx.beginPath();
  ctx.moveTo(x1, y1 - barrierHeightPx);
  ctx.lineTo(x1 + 52, y1 - barrierHeightPx);
  ctx.lineTo(x1 + 22, y1);
  ctx.lineTo(x1, y1);
  ctx.closePath();
  ctx.fill();

  // South Perimeter Glass Barrier
  ctx.fillStyle = glassFill;
  ctx.fillRect(x1, y2, x2 - x1, barrierHeightPx);
  ctx.strokeRect(x1, y2, x2 - x1, barrierHeightPx);
  ctx.fillStyle = reflectionFill;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 52, y2);
  ctx.lineTo(x2 - 22, y2 + barrierHeightPx);
  ctx.lineTo(x2, y2 + barrierHeightPx);
  ctx.closePath();
  ctx.fill();

  // West Perimeter Glass Barrier with Archway Opening at Y=1320..1340
  const arcYMin = Math.max(y1, (1320 / 2000) * height);
  const arcYMax = Math.min(y2, (1340 / 2000) * height);
  ctx.fillStyle = glassFill;
  if (arcYMin > y1) {
    ctx.fillRect(x1 - barrierHeightPx, y1, barrierHeightPx, arcYMin - y1);
    ctx.strokeRect(x1 - barrierHeightPx, y1, barrierHeightPx, arcYMin - y1);
  }
  if (y2 > arcYMax) {
    ctx.fillRect(x1 - barrierHeightPx, arcYMax, barrierHeightPx, y2 - arcYMax);
    ctx.strokeRect(x1 - barrierHeightPx, arcYMax, barrierHeightPx, y2 - arcYMax);
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.fillRect(x1 - barrierHeightPx, arcYMin, barrierHeightPx, Math.max(8, arcYMax - arcYMin));
  ctx.fillStyle = reflectionFill;
  ctx.beginPath();
  ctx.moveTo(x1 - barrierHeightPx, y1);
  ctx.lineTo(x1 - barrierHeightPx, y1 + 52);
  ctx.lineTo(x1, y1 + 22);
  ctx.lineTo(x1, y1);
  ctx.closePath();
  ctx.fill();

  // East Perimeter Glass Barrier
  ctx.fillStyle = glassFill;
  ctx.fillRect(x2, y1, barrierHeightPx, y2 - y1);
  ctx.strokeRect(x2, y1, barrierHeightPx, y2 - y1);
  ctx.fillStyle = reflectionFill;
  ctx.beginPath();
  ctx.moveTo(x2 + barrierHeightPx, y2);
  ctx.lineTo(x2 + barrierHeightPx, y2 - 52);
  ctx.lineTo(x2, y2 - 22);
  ctx.lineTo(x2, y2);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Renders full 7-color Rainbow Striped architectural side walls (100% identical across SD, HD, and UHD).
 */
export function drawRainbowStripedWalls(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lighting: LightingCondition,
  wallSpanRatio: number = 0.2
): void {
  const alpha = lighting === 'Night' ? 0.22 : lighting === 'Evening' ? 0.52 : 0.82;
  const stripeCount = RAINBOW_WALL_COLORS.length;
  const stripeWidth = (width * wallSpanRatio) / stripeCount;

  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < stripeCount; i++) {
    const color = RAINBOW_WALL_COLORS[i];

    // Left Wall
    ctx.fillStyle = color;
    ctx.fillRect(i * stripeWidth, 0, stripeWidth + 0.5, height);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(i * stripeWidth, 0, stripeWidth * 0.5, height);

    // Right Wall
    ctx.fillStyle = color;
    ctx.fillRect(width - (i + 1) * stripeWidth, 0, stripeWidth + 0.5, height);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(width - (i + 1) * stripeWidth, 0, stripeWidth * 0.5, height);
  }
  ctx.restore();
}

/**
 * Renders the exterior Cellar Ramp wall with embossed light-blue/black triangles
 * and its framed 20-foot by 20-foot square mirror.
 */
export function drawCellarExteriorMirrorWall(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  gridX: number,
  gridY: number,
  facingDirection: string,
  lighting: LightingCondition
): void {
  const dist = Math.max(5, Math.hypot(gridX - 20, gridY - 1350));
  const mirrorScale = Math.min(1.6, 45 / dist);
  const mirrorSize = Math.round(96 * mirrorScale);
  const mirrorX = facingDirection === 'West' ? width * 0.5 - mirrorSize * 0.5 : width * 0.16;
  const mirrorY = horizonY - mirrorSize * 0.5;

  const backingX = mirrorX - 22 * mirrorScale;
  const backingY = mirrorY - 26 * mirrorScale;
  const backingW = mirrorSize + 44 * mirrorScale;
  const backingH = mirrorSize + 52 * mirrorScale;

  ctx.save();
  ctx.fillStyle = lighting === 'Night' ? '#1e2530' : '#4b5563';
  ctx.fillRect(backingX, backingY, backingW, backingH);

  // Embossed light-blue (#add8e6) and black triangular pattern
  const triangleStep = Math.max(12, 16 * mirrorScale);
  const triangleRows = Math.ceil(backingH / triangleStep);
  for (let r = 0; r < triangleRows; r++) {
    const ty = backingY + r * triangleStep;
    ctx.fillStyle = r % 2 === 0 ? '#add8e6' : '#000000';
    ctx.beginPath();
    ctx.moveTo(backingX, ty);
    ctx.lineTo(backingX + 16 * mirrorScale, ty + triangleStep * 0.5);
    ctx.lineTo(backingX, ty + triangleStep);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(backingX + backingW, ty);
    ctx.lineTo(backingX + backingW - 16 * mirrorScale, ty + triangleStep * 0.5);
    ctx.lineTo(backingX + backingW, ty + triangleStep);
    ctx.closePath();
    ctx.fill();
  }

  // Ornate silver/chrome 20ft x 20ft square frame
  ctx.strokeStyle = lighting === 'Night' ? '#94a3b8' : '#e2e8f0';
  ctx.lineWidth = Math.max(3, 5 * mirrorScale);
  ctx.strokeRect(mirrorX, mirrorY, mirrorSize, mirrorSize);

  // Reflective glass surface (cached local linear gradient)
  ctx.save();
  ctx.translate(mirrorX, mirrorY);
  ctx.fillStyle = getCachedLocalLinearGradient(
    ctx,
    `foyer_mirror|${mirrorSize}`,
    0,
    0,
    mirrorSize,
    mirrorSize,
    [
      [0, 'rgba(224, 242, 254, 0.85)'],
      [0.5, 'rgba(255, 255, 255, 0.92)'],
      [1, 'rgba(186, 230, 253, 0.78)'],
    ]
  );
  ctx.fillRect(0, 0, mirrorSize, mirrorSize);
  ctx.restore();

  // Diagonal shine streak across square mirror
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = Math.max(2, 3 * mirrorScale);
  ctx.beginPath();
  ctx.moveTo(mirrorX + 10 * mirrorScale, mirrorY + mirrorSize - 10 * mirrorScale);
  ctx.lineTo(mirrorX + mirrorSize - 10 * mirrorScale, mirrorY + 10 * mirrorScale);
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders a calibrated horizontal or gated Brass Railing (Porches, Mezzanines, Playgrounds).
 */
export function drawBrassRailingSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number,
  postHeightPx: number = 14,
  postSpacingPx: number = 32,
  color: string = '#d4af37'
): void {
  if (x2 <= x1) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  if (postHeightPx > 0) {
    ctx.moveTo(x1, y + postHeightPx * 0.5);
    ctx.lineTo(x2, y + postHeightPx * 0.5);
    for (let px = x1; px <= x2; px += Math.max(12, postSpacingPx)) {
      ctx.moveTo(px, y);
      ctx.lineTo(px, y + postHeightPx);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders a 10-foot climb-resistant Silver/Brass Barred Safety Fence (Spectator Area / Gyms / Playgrounds).
 */
export function drawBarredSafetyFence(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  strokeColor: string = '#c0c0c0'
): void {
  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);

  // Inner climb-resistant stanchion ticks
  ctx.lineWidth = 1.5;
  const tickStep = Math.max(14, Math.min(32, w / 24));
  ctx.beginPath();
  for (let px = x; px <= x + w; px += tickStep) {
    ctx.moveTo(px, y - 3);
    ctx.lineTo(px, y + 3);
    ctx.moveTo(px, y + h - 3);
    ctx.lineTo(px, y + h + 3);
  }
  for (let py = y; py <= y + h; py += tickStep) {
    ctx.moveTo(x - 3, py);
    ctx.lineTo(x + 3, py);
    ctx.moveTo(x + w - 3, py);
    ctx.lineTo(x + w + 3, py);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders a stacked fire-resistant ceramic wall backdrop (Communal Store & Commercial Wings).
 */
export function drawStackedCeramicTileWall(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  lighting: LightingCondition,
  tileW: number = 40,
  tileH: number = 20
): void {
  ctx.save();
  ctx.fillStyle = lighting === 'Night' ? '#2a2015' : lighting === 'Evening' ? '#3a2e21' : '#4a3b2b';
  ctx.fillRect(0, 0, width, horizonY);

  ctx.strokeStyle = lighting === 'Night' ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = 0; y < horizonY; y += tileH) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    const offset = (Math.floor(y / tileH) % 2) * (tileW / 2);
    for (let x = offset; x < width; x += tileW) {
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + tileH);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders a structural column with dark metallic cap/base and gleaming brass support rings.
 */
export function drawStructuralBrassPillar(
  ctx: CanvasRenderingContext2D,
  px: number,
  topY: number,
  bottomY: number,
  halfWidthPx: number,
  lighting: LightingCondition,
  cacheKey: string = 'brass_pillar'
): void {
  const pillarGrad = getCachedLocalLinearGradient(
    ctx,
    `${cacheKey}|${lighting}`,
    -halfWidthPx,
    0,
    halfWidthPx,
    0,
    lighting === 'Night'
      ? [
          [0, '#1a1a1a'],
          [0.3, '#333333'],
          [0.7, '#444444'],
          [1, '#1a1a1a'],
        ]
      : [
          [0, '#555555'],
          [0.3, '#888888'],
          [0.7, '#aaaaaa'],
          [1, '#444444'],
        ]
  );

  ctx.save();
  ctx.translate(px, 0);
  ctx.fillStyle = pillarGrad;
  ctx.fillRect(-halfWidthPx, topY, halfWidthPx * 2, bottomY - topY);

  // Caps & bases
  ctx.fillStyle = lighting === 'Night' ? '#111111' : '#2d2d2d';
  ctx.fillRect(-halfWidthPx - 7, bottomY - 5, halfWidthPx * 2 + 14, 10);
  ctx.fillRect(-halfWidthPx - 5, topY, halfWidthPx * 2 + 10, 12);

  // Brass support bands
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(-halfWidthPx - 1, bottomY - 110, halfWidthPx * 2 + 2, 6);
  ctx.fillRect(-halfWidthPx - 1, topY + 50, halfWidthPx * 2 + 2, 6);
  ctx.restore();
}

/**
 * Renders rooftop solar panels cleanly as an architectural energy building block.
 */
export function drawSolarPanelArray(
  ctx: CanvasRenderingContext2D,
  width: number,
  panelY: number = 5,
  count: number = 15,
  panelH: number = 30
): void {
  const slotW = width / Math.max(1, count);
  const panelW = slotW * 0.8;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = (i + 0.1) * slotW;
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x, panelY, panelW, panelH);
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, panelY, panelW, panelH);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    for (let j = 1; j < 4; j++) {
      ctx.moveTo(x + (j * panelW) / 4, panelY);
      ctx.lineTo(x + (j * panelW) / 4, panelY + panelH);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders a 18-foot-clearance rainbow roll-up delivery gate architectural building block.
 */
export function drawRainbowRollupDeliveryGate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  ctx.fillStyle = '#8b6508';
  ctx.fillRect(x - 5, y - 5, w + 10, h + 5);

  const slatGrad = getCachedLocalLinearGradient(
    ctx,
    `rollup_slat|${Math.round(x)}|${Math.round(w)}`,
    x,
    0,
    x + w,
    0,
    [
      [0, '#cd7f32'],
      [0.5, '#ffd700'],
      [1, '#cd7f32'],
    ]
  );
  for (let sy = y; sy < y + h; sy += 8) {
    ctx.fillStyle = slatGrad;
    ctx.fillRect(x, sy, w, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(x, sy + 6, w, 2);
  }

  ctx.globalAlpha = 0.25;
  const colors = ['#ff0000', '#ffa500', '#ffff00', '#008000', '#0000ff', '#8b00ff'];
  const bandW = w / colors.length;
  colors.forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.fillRect(x + idx * bandW, y, bandW, h);
  });
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 8px sans-serif';
  ctx.fillText('WARN: 18FT CLEARANCE', x + 10, y - 10);
  ctx.restore();
}

/**
 * Renders a floor Cellar Goods Shutter trapdoor architectural block.
 */
export function drawCellarGoodsShutter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = 'rgba(100, 80, 50, 0.42)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let sy = y + 4; sy < y + h; sy += 8) {
    ctx.moveTo(x, sy);
    ctx.lineTo(x + w, sy);
  }
  ctx.stroke();

  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#444444';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 7px monospace';
  ctx.fillText('CELLAR GOODS SHUTTER', x + 15, y + h - 10);
  ctx.restore();
}

