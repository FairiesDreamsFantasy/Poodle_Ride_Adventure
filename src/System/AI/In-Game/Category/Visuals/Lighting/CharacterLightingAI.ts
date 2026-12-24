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

const nightHaloCache = new WeakMap<CanvasRenderingContext2D, { key: string; grad: CanvasGradient }>();

function getCachedNightHalo(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  alpha: number
): CanvasGradient {
  const key = `${width}x${height}|${alpha}`;
  const cached = nightHaloCache.get(ctx);
  if (cached && cached.key === key) {
    return cached.grad;
  }
  const cx = width * 0.5;
  const cy = height * 0.68;
  const radius = Math.min(width, height) * 0.44;
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius);
  halo.addColorStop(0, `rgba(255, 250, 240, ${alpha})`);
  halo.addColorStop(0.65, `rgba(255, 250, 240, ${alpha * 0.35})`);
  halo.addColorStop(1, 'rgba(255, 250, 240, 0)');
  nightHaloCache.set(ctx, { key, grad: halo });
  return halo;
}

export interface CharacterLightingProfile {
  /** Invariant 1.0 brightness factor — characters are never dimmed by environment lighting. */
  readonly selfLitBrightness: 1.0;
  /** Resets canvas CSS filters (`ctx.filter = 'none'`) prior to character draw. */
  readonly isolateFromSceneFilters: true;
  /** Resets compositing & alpha (`source-over`, `globalAlpha = 1`) prior to character draw. */
  readonly isolateFromAmbientDimming: true;
  /** Preserves original handcrafted palette without night tinting or color-shift overlays. */
  readonly preserveOriginalColorSignature: true;
  /** Gentle neutral radial separation halo behind characters strictly at Night (0 during Day/Evening). */
  readonly nightSeparationHaloAlpha: number;
  readonly lightingMode: AmbientLightingMode;
  readonly visualPrefs: string;
}

/**
 * Resolves the scientific self-lit character illumination profile.
 * Brightness is mathematically invariant (`1.0`) across every lighting mode and visual preset.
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
    nightSeparationHaloAlpha: isNight ? 0.06 : 0,
    lightingMode: resolvedMode,
    visualPrefs,
  };
}

/**
 * Executes character drawing inside a strictly isolated self-lit rendering pass.
 *
 * 1. Saves canvas state and resets any ambient filter, alpha, blend mode, or shadow state
 *    left over by environment or retro scene post-passes.
 * 2. In Night mode, paints a clean, subtle neutral separation halo BEHIND the character
 *    so dark silhouettes never merge into ultra-black night backdrops while leaving every
 *    handcrafted character color untouched.
 * 3. Invokes `drawCharacterFn()` at 100% un-dimmed brightness.
 * 4. Restores canvas state cleanly.
 */
export function renderSelfLitCharacterPass(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isNight: boolean,
  visualPrefs: string,
  drawCharacterFn: () => void,
  lightingMode?: AmbientLightingMode
): CharacterLightingProfile {
  const profile = resolveIndependentCharacterLighting(isNight, visualPrefs, lightingMode);

  ctx.save();
  try {
    // Isolate character pass from any environmental filters, dimming, or blend states
    if ('filter' in ctx) {
      ctx.filter = 'none';
    }
    ctx.globalAlpha = profile.selfLitBrightness;
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'rgba(0, 0, 0, 0)';

    // Subtle behind-character radial separation strictly during Night mode (cached gradient)
    if (profile.nightSeparationHaloAlpha > 0 && typeof ctx.createRadialGradient === 'function') {
      ctx.fillStyle = getCachedNightHalo(ctx, width, height, profile.nightSeparationHaloAlpha);
      ctx.fillRect(0, 0, width, height);
    }

    drawCharacterFn();
  } finally {
    ctx.restore();
  }

  return profile;
}
