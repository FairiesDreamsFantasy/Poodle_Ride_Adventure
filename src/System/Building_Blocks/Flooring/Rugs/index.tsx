/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Flooring/Rugs/index.tsx
 *
 * Canonical ARCHITECTURAL RUGS Building Block.
 * Distinct from Itemized Rugs (System/Items/Objects/Rugs), architectural rugs are
 * permanent built-in floor inlays and ceremonial runners (such as the Grand Playground
 * green floral rug, garden rose medallion, and arcade ceremonial runners).
 */
import {
  BuildingBlockFlooringAI,
  CANONICAL_ARCHITECTURAL_RUGS,
} from '@/src/System/AI/In-Game/Category/Building_Blocks/Flooring';
import type { LightingCondition } from '@/src/System/AI/In-Game/Category/Building_Blocks/Tiles';

export interface Rug {
  id: string;
  name: string;
  shape: 'Rectangle' | 'Round' | 'Oval';
  color: string;
  pattern?: string;
}

export const ARCHITECTURAL_RUGS: Rug[] = Object.values(CANONICAL_ARCHITECTURAL_RUGS).map((spec) => ({
  id: spec.id,
  name: spec.name,
  shape: spec.shape,
  color: spec.colorDay,
  pattern: spec.pattern,
}));

export const RUGS: Rug[] = ARCHITECTURAL_RUGS;

/**
 * Shared 5-point star / floral radial geometry helper (used by both Architectural
 * & Itemized Rugs so zero star math is duplicated).
 */
export function traceFivePointStarPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  scaleY: number = 1
): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r * scaleY;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/**
 * Renders the permanent architectural Green Floral Rug used in The Grand Playground
 * (calibrated Day/Evening/Night color & deterministic 5-petal flowers).
 */
export function drawArchitecturalFloralRug(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rugId: string = 'playground_floral_rug_green',
  lighting: LightingCondition = 'Day',
  petalSpacingPx: number = 150
): void {
  const { primary, accent } = BuildingBlockFlooringAI.resolveArchitecturalRugColor(rugId, lighting);
  ctx.save();
  ctx.fillStyle = primary;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = lighting === 'Night' ? 'rgba(212, 175, 55, 0.35)' : '#d4af37';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  const safeStep = Math.max(40, petalSpacingPx);
  ctx.fillStyle = accent;
  for (let fx = x + 50; fx < x + w - 25; fx += safeStep) {
    for (let fy = y + 50; fy < y + h - 25; fy += safeStep) {
      ctx.beginPath();
      ctx.arc(fx, fy, 10, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        const angle = (i * 2 * Math.PI) / 5;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(angle) * 15, fy + Math.sin(angle) * 15, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

/**
 * Renders a circular built-in architectural medallion rug (Garden Rose / Central Green Daisy).
 */
export function drawArchitecturalRoundRug(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radiusX: number,
  radiusY: number = radiusX,
  rugId: string = 'central_rug_green',
  lighting: LightingCondition = 'Day'
): void {
  const { primary, accent } = BuildingBlockFlooringAI.resolveArchitecturalRugColor(rugId, lighting);
  ctx.save();
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.ellipse(cx, cy, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.5, radiusX * 0.05);
  ctx.stroke();

  const florets = 12;
  ctx.fillStyle = accent;
  for (let i = 0; i < florets; i++) {
    const a = (i * Math.PI * 2) / florets;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * radiusX * 0.78, cy + Math.sin(a) * radiusY * 0.78, Math.max(2, radiusX * 0.05), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
