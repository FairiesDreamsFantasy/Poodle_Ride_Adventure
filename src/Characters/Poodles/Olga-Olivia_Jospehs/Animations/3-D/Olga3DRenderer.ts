/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Characters/Poodles/Olga-Olivia_Jospehs/Animations/3-D/Olga3DRenderer.ts
 *
 * Dedicated Non-Elegant 3-D / Active3D Renderer for Olga-Olivia Jospehs.
 *
 * SCIENTIFIC MANDATE:
 * - Strictly isolated from `Poodle3DRenderer.ts` and all crafted/classic 3-D renderers.
 * - Uses Olga-Olivia's ordinary real-world Set Gait System & non-crafted hop animations
 *   so she never uses elegant animation systems in 3-D, Active3D, 3DPlus, or Super3D.
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { computeOlgaNonElegantMotion } from '../OlgaAnimationSystem';

export function drawOlgaOlivia3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSeconds: number,
  state?: Partial<GameState>
): void {
  const isJumping = Boolean(state?.isJumping);
  const isRunningJump = Boolean(state?.isRunningJump);
  const isLeaning = Boolean(state?.isLeaning);
  const movementMode = state?.movementMode || 'Walk';

  const motion = computeOlgaNonElegantMotion(
    timeSeconds,
    movementMode,
    isJumping,
    isRunningJump,
    isLeaning
  );

  const centerX = width / 2;
  const baseY = height - 85;
  const totalOffsetY = motion.bobOffsetY + motion.jumpOffsetY;

  ctx.save();
  ctx.translate(centerX, baseY + totalOffsetY);
  ctx.rotate(motion.jumpPitchRad);
  ctx.scale(motion.bodyScaleX, motion.bodyScaleY);

  // Ground shadow shrinks slightly when performing her short non-crafted hop
  const shadowScale = isJumping ? 0.72 : 1.0;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 38 - motion.jumpOffsetY * 0.7, 92 * shadowScale, 20 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1. Stocky 3-D Shaded Mottled Dark Grey Torso (4.0ft proportions)
  const rearGrad = ctx.createRadialGradient(-24, -52, 12, 0, -45, 95);
  rearGrad.addColorStop(0, '#535353');
  rearGrad.addColorStop(1, '#262626');
  ctx.fillStyle = rearGrad;
  ctx.beginPath();
  ctx.ellipse(0, -45, 84, 68, 0, 0, Math.PI * 2);
  ctx.fill();

  const chestGrad = ctx.createRadialGradient(-18, -108, 10, 0, -96, 88);
  chestGrad.addColorStop(0, '#5a5a5a');
  chestGrad.addColorStop(1, '#2e2e2e');
  ctx.fillStyle = chestGrad;
  ctx.beginPath();
  ctx.ellipse(0, -96, 76, 66, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Non-elegant ordinary 3-D paws (choppy Set Gait swing / tucked on hop)
  const pawY = 12 + motion.pawCycleOffset;
  ctx.fillStyle = '#2a2a2a';
  ctx.beginPath();
  ctx.roundRect(-52, pawY - 14, 24, 34, 6);
  ctx.roundRect(28, pawY - 14 - motion.pawCycleOffset * 0.4, 24, 34, 6);
  ctx.fill();

  // 3. Dull Matte Gray Collar & Square Charm (zero shine)
  ctx.fillStyle = '#383838';
  ctx.fillRect(-38, -158 + motion.headDipOffsetY * 0.4, 76, 16);
  ctx.fillStyle = '#666666';
  ctx.fillRect(-8, -142 + motion.headDipOffsetY * 0.4, 16, 16);
  ctx.strokeStyle = '#444444';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-8, -142 + motion.headDipOffsetY * 0.4, 16, 16);

  // 4. Head (Non-standardized coupling — dips with rider lean/hop)
  const headY = -205 + motion.headDipOffsetY;
  const headRadius = 54;
  const headGrad = ctx.createRadialGradient(-12, headY - 10, 6, 0, headY, headRadius);
  headGrad.addColorStop(0, '#5e5e5e');
  headGrad.addColorStop(1, '#363636');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, headY, headRadius, 0, Math.PI * 2);
  ctx.fill();

  // Short Babylonian static hair spikes
  ctx.strokeStyle = '#292929';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 360; i += 24) {
    const angle = (i * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * headRadius, headY + Math.sin(angle) * headRadius);
    ctx.lineTo(Math.cos(angle) * (headRadius + 11), headY + Math.sin(angle) * (headRadius + 11));
    ctx.stroke();
  }

  // Thick dark eyebrows
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-24, headY - 16);
  ctx.lineTo(-8, headY - 19);
  ctx.moveTo(8, headY - 19);
  ctx.lineTo(24, headY - 16);
  ctx.stroke();

  // Eyes
  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(-16, headY - 4, 5.5, 0, Math.PI * 2);
  ctx.arc(16, headY - 4, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Standardization C: Cold & Wet glossy dark nose
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(0, headY + 14, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.arc(-3, headY + 11, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
