/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Lighting/index.tsx
 *
 * Canonical Architectural Lighting Building Block.
 * Provides reusable ambient ceiling glow, overhead circular LED arrays,
 * and perspective wall LED strip renderers backed by BuildingBlockLightingAI.
 */
import {
  BuildingBlockLightingAI,
  ArchitecturalLightProfile,
  ProjectedWallLed,
} from '@/src/System/AI/In-Game/Category/Building_Blocks/Lighting';
import { LightingCondition } from '@/src/System/AI/In-Game/Category/Building_Blocks/Tiles';
import {
  drawSoftGlowCircle,
  getCachedLocalRadialGradient,
} from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

export { BuildingBlockLightingAI };
export type { ArchitecturalLightProfile, ProjectedWallLed };

/**
 * Renders calibrated central ambient luminance glow (zero per-frame gradient allocations).
 */
export function drawAmbientRoomGlow(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizonY: number,
  lighting: LightingCondition,
  cachePrefix: string = 'room_glow',
  isElevatedMezzanine: boolean = false
): void {
  const profile = BuildingBlockLightingAI.resolveRoomLightProfile(lighting, { isElevatedMezzanine });
  ctx.save();
  ctx.globalAlpha = profile.ambientGlowAlpha;
  ctx.translate(width * 0.5, horizonY);
  ctx.fillStyle = getCachedLocalRadialGradient(
    ctx,
    `${cachePrefix}|${lighting}|${isElevatedMezzanine ? 'sky' : 'floor'}`,
    0,
    0,
    0,
    0,
    0,
    400,
    [
      [0, profile.ambientGlowColor],
      [1, 'rgba(255, 255, 170, 0)'],
    ]
  );
  ctx.fillRect(-width * 0.5, -horizonY, width, height);
  ctx.restore();
}

/**
 * Renders perspective wall-mounted LED lights (e.g., Floor Foyer Southwest Rectangle LEDs).
 */
export function drawPerspectiveWallLedStrip(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  areaDepthFeet: number,
  options?: {
    readonly xRatio?: number;
    readonly startYFeet?: number;
    readonly endYFeet?: number;
    readonly spacingFeet?: number;
    readonly coreColor?: string;
    readonly glowColor?: string;
  }
): void {
  const leds = BuildingBlockLightingAI.projectWallLedStrip(
    width,
    horizonY,
    areaDepthFeet,
    options?.xRatio ?? 0.05,
    options?.startYFeet ?? 0,
    options?.endYFeet ?? 828,
    options?.spacingFeet ?? 30
  );

  const coreColor = options?.coreColor ?? '#ffffff';
  const glowColor = options?.glowColor ?? 'rgba(255, 255, 255, 0.45)';

  for (const led of leds) {
    drawSoftGlowCircle(
      ctx,
      led.screenX,
      led.screenY,
      led.coreRadius,
      led.glowRadius,
      coreColor,
      glowColor
    );
  }
}

/**
 * Renders calibrated overhead circular architectural LED lamps.
 */
export function drawCeilingLedFixtures(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  lighting: LightingCondition,
  timeSeconds: number,
  lampCount: number = 8,
  trimColor: string = '#d4af37'
): void {
  const visibleLamps = Math.min(10, Math.max(0, lampCount));
  if (visibleLamps === 0) return;

  const profile = BuildingBlockLightingAI.resolveRoomLightProfile(lighting);
  const pulse = BuildingBlockLightingAI.computeLampPulseFactor(timeSeconds);
  const span = width * 0.72;
  const startX = (width - span) * 0.5;
  const step = visibleLamps > 1 ? span / (visibleLamps - 1) : 0;
  const ly = horizonY * 0.44;
  const baseRadius = Math.max(4, Math.min(9, width * 0.009)) * pulse;

  ctx.save();
  for (let i = 0; i < visibleLamps; i++) {
    const lx = visibleLamps === 1 ? width * 0.5 : startX + i * step;
    drawSoftGlowCircle(
      ctx,
      lx,
      ly,
      baseRadius,
      baseRadius * 2.6,
      profile.lampColor,
      profile.lampHaloColor
    );
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(lx, ly, baseRadius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
