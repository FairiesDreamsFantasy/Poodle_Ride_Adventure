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
