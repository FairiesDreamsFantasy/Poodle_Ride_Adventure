/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
// Modular Decor Element: African Lion Circular Picture (8ft diameter)
// Positioned on the North wall of Selector House (10 to 100 ft from west wall).

import { getCachedLocalRadialGradient } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

export interface AfricanLionDecorProps {
  centerX: number;
  centerY: number;
  radius: number;
}

export function drawAfricanLionDecor(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();

  // Circular Gold Frame
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.fillStyle = '#D4AF37'; // Metallic Gold
  ctx.fill();

  // Clip to inner circle
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // African Savannah Golden Sunset Background (cached local radial gradient)
  const quantR = Math.max(8, Math.round(r));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = getCachedLocalRadialGradient(
    ctx,
    `selector_lion_sun|${quantR}`,
    0,
    -quantR * 0.2,
    Math.min(5, quantR * 0.25),
    0,
    0,
    quantR,
    [
      [0, '#FFD700'],
      [0.5, '#FF8C00'],
      [1, '#8B0000'],
    ]
  );
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();

  // Acacia Tree Silhouette
  ctx.fillStyle = '#1A0D00';
  ctx.fillRect(cx - r * 0.6, cy + r * 0.1, r * 0.1, r * 0.6);
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.55, cy + r * 0.1, r * 0.4, r * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Majestic African Lion Silhouette / Portrait
  ctx.fillStyle = '#110800'; // Dark silhouette against golden sun
  // Head
  ctx.beginPath();
  ctx.arc(cx + r * 0.1, cy + r * 0.05, r * 0.25, 0, Math.PI * 2); // Lion mane
  ctx.fill();

  ctx.fillStyle = '#2A1500';
  ctx.beginPath();
  ctx.arc(cx + r * 0.1, cy + r * 0.1, r * 0.15, 0, Math.PI * 2); // Face
  ctx.fill();

  ctx.restore();
}
