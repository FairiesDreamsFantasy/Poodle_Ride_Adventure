/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Flooring/Carpet/index.tsx
 *
 * Canonical Architectural Carpet Building Block.
 * Provides calibrated 2-D and 3-D procedural wall-to-wall & mezzanine runner carpet renderers.
 */
import {
  BuildingBlockFlooringAI,
  CANONICAL_ARCHITECTURAL_CARPETS,
} from '@/src/System/AI/In-Game/Category/Building_Blocks/Flooring';
import type { LightingCondition } from '@/src/System/AI/In-Game/Category/Building_Blocks/Tiles';

export interface Carpet {
  id: string;
  name: string;
  color: string;
  pile: 'Low' | 'Medium' | 'High';
}

export const CARPETS: Carpet[] = Object.values(CANONICAL_ARCHITECTURAL_CARPETS).map((spec) => ({
  id: spec.id,
  name: spec.name,
  color: spec.colorDay,
  pile: spec.pile,
}));

export function drawArchitecturalCarpet2D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  carpetId: string = 'plush_carpet_cream',
  lighting: LightingCondition = 'Day'
): void {
  const fill = BuildingBlockFlooringAI.resolveCarpetColor(carpetId, lighting);
  const spec = CANONICAL_ARCHITECTURAL_CARPETS[carpetId] ?? CANONICAL_ARCHITECTURAL_CARPETS.plush_carpet_cream;
  ctx.save();
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);

  // Subtle weave lines scaled to pile depth
  ctx.strokeStyle = lighting === 'Night' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 1;
  const step = spec.pile === 'High' ? 8 : 12;
  ctx.beginPath();
  for (let py = y + step; py < y + h; py += step) {
    ctx.moveTo(x, py);
    ctx.lineTo(x + w, py);
  }
  ctx.stroke();

  ctx.strokeStyle = spec.trimColor;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

export function drawArchitecturalCarpet3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizonY: number,
  carpetId: string = 'plush_carpet_cream',
  lighting: LightingCondition = 'Day'
): void {
  const fill = BuildingBlockFlooringAI.resolveCarpetColor(carpetId, lighting);
  const spec = CANONICAL_ARCHITECTURAL_CARPETS[carpetId] ?? CANONICAL_ARCHITECTURAL_CARPETS.plush_carpet_cream;
  ctx.save();
  ctx.fillStyle = fill;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // Perspective woven pile texture
  ctx.strokeStyle = lighting === 'Night' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let z = 14; z >= 1; z--) {
    const y = horizonY + ((height - horizonY) * (15 - z)) / 14;
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // Golden carpet border strip
  ctx.fillStyle = spec.trimColor;
  ctx.fillRect(0, horizonY, width, 3);
  ctx.restore();
}
