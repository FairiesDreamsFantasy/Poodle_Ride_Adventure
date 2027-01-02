/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/**
 * Canonical Rugs Subsystem (System/Items/Objects/Rugs)
 * Houses the circular Rasta Medallion Rug (Red, Gold, Green concentric rings with
 * a complete 5-point center black star) and the Quiet Nook Green Meditation Prayer Rug.
 */

export interface RugDefinition {
  id: string;
  name: string;
  shape: 'Circular' | 'Rectangular';
  radiusFeet?: number;
  colors: string[];
  hasCenterStar?: boolean;
}

export const RUGS_REGISTRY: RugDefinition[] = [
  {
    id: 'rasta_medallion_rug',
    name: 'Circular Rasta Medallion Rug',
    shape: 'Circular',
    radiusFeet: 120,
    colors: ['#c00000', '#ffd700', '#008000', '#111111'],
    hasCenterStar: true,
  },
  {
    id: 'quiet_nook_prayer_rug',
    name: 'Quiet Nook Green Meditation Prayer Rug',
    shape: 'Circular',
    radiusFeet: 45,
    colors: ['#2e5c38', '#ffd700'],
    hasCenterStar: false,
  },
];

const traceFivePointStar = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  scaleY: number = 1
): void => {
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
};

export const drawRastaMedallionRug2D = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
): void => {
  ctx.save();
  // Outer Red Ring
  ctx.fillStyle = '#c00000';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // Middle Gold Ring
  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.75, 0, Math.PI * 2);
  ctx.fill();

  // Inner Green Ring
  ctx.fillStyle = '#008000';
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Center 5-Point Black Star (mathematically complete)
  ctx.fillStyle = '#111111';
  traceFivePointStar(ctx, cx, cy, radius * 0.34, radius * 0.14, 1);
  ctx.fill();
  ctx.restore();
};

export const drawRastaMedallionRug3D = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radiusX: number,
  radiusY: number
): void => {
  ctx.save();
  const ratio = radiusY / Math.max(1, radiusX);

  ctx.fillStyle = '#c00000';
  ctx.beginPath();
  ctx.ellipse(cx, cy, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.ellipse(cx, cy, radiusX * 0.75, radiusY * 0.75, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#008000';
  ctx.beginPath();
  ctx.ellipse(cx, cy, radiusX * 0.5, radiusY * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#111111';
  traceFivePointStar(ctx, cx, cy, radiusX * 0.34, radiusX * 0.14, ratio);
  ctx.fill();
  ctx.restore();
};

export const drawMeditationPrayerRug2D = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
): void => {
  ctx.save();
  ctx.fillStyle = '#2e5c38';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = Math.max(1.5, radius * 0.08);
  ctx.stroke();
  // Inner serenity ring
  ctx.strokeStyle = 'rgba(255, 215, 0, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
};

export const drawMeditationPrayerRug3D = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radiusX: number,
  radiusY: number
): void => {
  ctx.save();
  ctx.fillStyle = '#2e5c38';
  ctx.beginPath();
  ctx.ellipse(cx, cy, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 215, 0, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, radiusX * 0.7, radiusY * 0.7, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
};
