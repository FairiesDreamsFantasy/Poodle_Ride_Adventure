/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Visuals/Lighting/CharacterLightingAI.ts
 *
 * Scientific Independent Self-Lit Character Brightness AI.
 * Inspired by Opossum Ride Adventure's constant-visibility character lighting:
 * ensures every character (crafted poodles 2-D/3-D, riders, POV, ride-on toys,
 * and Babylonian characters) renders at 100% constant self-lit brightness,
 * completely unaffected by Day/Evening/Night lighting conditions, dark rooms,
 * or retro/polygon/vignette scene post-passes.
 *
 * Strictly zero modifications to protected character renderer masterpieces.
 */

export type AmbientLightingMode = 'Day' | 'Evening' | 'Night';

export interface CharacterLightingProfile {
  /** Invariant 1.0 brightness factor — characters are never dimmed by environment lighting. */
  readonly selfLitBrightness: 1.0;
  /** Resets canvas CSS filters (`ctx.filter = 'none'`) prior to character draw when active. */
  readonly isolateFromSceneFilters: true;
  /** Resets compositing & alpha (`source-over`, `globalAlpha = 1`) prior to character draw. */
  readonly isolateFromAmbientDimming: true;
  /** Preserves original handcrafted palette without night tinting or color-shift overlays. */
  readonly preserveOriginalColorSignature: true;
  /** Disabled (0): characters stay 100% self-lit without a full-canvas gradient glow halo. */
  readonly nightSeparationHaloAlpha: 0;
  readonly lightingMode: AmbientLightingMode;
  readonly visualPrefs: string;
}

/**
 * Resolves the scientific self-lit character illumination profile.
 * Brightness is mathematically invariant (`1.0`) across every lighting mode and visual preset.
 * Gradient glow halo is strictly 0 to prevent full-canvas alpha overdraw on desktop/mobile GPUs.
 */
export function resolveIndependentCharacterLighting(
  isNight: boolean,
  visualPrefs: string,
  lightingMode?: AmbientLightingMode
): CharacterLightingProfile {
  const resolvedMode: AmbientLightingMode = lightingMode ?? (isNight ? 'Night' : 'Day');
  return {
    selfLitBrightness: 1.0,
    isolateFromSceneFilters: true,
    isolateFromAmbientDimming: true,
    preserveOriginalColorSignature: true,
    nightSeparationHaloAlpha: 0,
    lightingMode: resolvedMode,
    visualPrefs,
  };
}

/**
 * Executes character drawing inside a strictly isolated self-lit rendering pass.
 *
 * 1. Saves canvas state and resets any ambient filter, alpha, blend mode, or shadow state
 *    left over by environment or retro scene post-passes.
 * 2. Invokes `drawCharacterFn()` directly at 100% un-dimmed self-lit brightness
 *    with zero full-canvas gradient halo overdraw.
 * 3. Restores canvas state cleanly.
 */
export function renderSelfLitCharacterPass(
  ctx: CanvasRenderingContext2D,
  _width: number,
  _height: number,
  isNight: boolean,
  visualPrefs: string,
  drawCharacterFn: () => void,
  lightingMode?: AmbientLightingMode
): CharacterLightingProfile {
  const profile = resolveIndependentCharacterLighting(isNight, visualPrefs, lightingMode);

  ctx.save();
  try {
    // Isolate character pass from any environmental filters, dimming, or blend states.
    // Only write ctx.filter when non-'none' to avoid Firefox/WebKit pipeline invalidation.
    if ('filter' in ctx && ctx.filter && ctx.filter !== 'none') {
      ctx.filter = 'none';
    }
    if (ctx.globalAlpha !== profile.selfLitBrightness) {
      ctx.globalAlpha = profile.selfLitBrightness;
    }
    if (ctx.globalCompositeOperation !== 'source-over') {
      ctx.globalCompositeOperation = 'source-over';
    }
    if (ctx.shadowBlur !== 0) {
      ctx.shadowBlur = 0;
      ctx.shadowColor = 'rgba(0, 0, 0, 0)';
    }

    drawCharacterFn();
  } finally {
    ctx.restore();
  }

  return profile;
}
