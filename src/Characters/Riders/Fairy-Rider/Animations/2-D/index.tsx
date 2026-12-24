/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Fairy-Rider 2-D Animations
 * Logic for 2D character rendering and sprite management.
 */

import {
  getCachedLocalLinearGradient,
  getCachedLocalRadialGradient,
} from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

/**
 * Draws the rider's legs fused into the poodle's fur
 */
export function drawRiderLegs(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  bottomY: number,
  leanOffset: number
) {
  const legGrad = getCachedLocalLinearGradient(
    ctx,
    'fairyRider|legs',
    -80, -60,
    -20, 60,
    [[0, "#ffffff"], [1, "#d0d0d0"]]
  );
  ctx.save();
  ctx.translate(centerX, bottomY - 80 + leanOffset);
  ctx.fillStyle = legGrad;
  
  // Left leg fusion
  ctx.beginPath();
  ctx.ellipse(-50, 0, 30, 60, Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();
  
  // Right leg fusion
  ctx.beginPath();
  ctx.ellipse(50, 0, 30, 60, -Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the rider's hands grasping the collar
 */
export function drawRiderHands(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  bottomY: number,
  leanOffset: number
) {
  // Hands (Shaded for 3D volume - Darker skin tone as specified)
  const handGrad = getCachedLocalRadialGradient(
    ctx,
    'fairyRider|hands',
    -5, -5, 5,
    0, 0, 22,
    [[0, "#3b2219"], [1, "#2a1811"]]
  );
  ctx.save();
  ctx.translate(centerX - 80, bottomY - 130 + leanOffset);
  ctx.fillStyle = handGrad;
  
  // Left hand
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  
  // Right hand
  ctx.beginPath();
  ctx.arc(160, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export const Rider2D = {
  name: "Fairy-Rider 2-D",
  type: "Sprite/Canvas",
};
