/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPixelationEngine.ts
 *
 * Scientific Pixelation, Dot-Matrix & Retro Quantization Engine.
 * Uses discrete pixel-block quantization from
 * System/AI/In-Game/Category/Visuals/Animations/Pixelations/General
 * to deliver authentic retro/Simulated3D/Vintage3D/Hybrid pixel-grid alignment
 * and palette-matched shading for every manor room.
 */

import {
  quantizePixelBlock,
  DEFAULT_PIXEL_BLOCK,
} from '@/src/System/AI/In-Game/Category/Visuals/Animations/Pixelations/General/index.tsx';
import type { PixelBlockConfig } from '@/src/System/Registry/AI/Visuals/Animations/Pixelations/General/index.tsx';
import { Manor3DSpec } from './PerspectiveEngine';
import { getCachedLocalRadialGradient } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

export interface ScientificManorPixelationModule {
  readonly name: string;
  readonly spec: Manor3DSpec;
  readonly active: boolean;
  readonly scale: number;
  readonly blockConfig: PixelBlockConfig;
  readonly palette: readonly string[];
  quantizeCoordinate: (x: number, y: number) => {
    blockX: number;
    blockY: number;
    renderX: number;
    renderY: number;
    width: number;
    height: number;
  };
  applyRetroPass: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    mode: 'Simulated3D' | 'Vintage3D' | 'Hybrid',
    isNight?: boolean
  ) => void;
}

const patternCacheByCtx = new WeakMap<CanvasRenderingContext2D, Map<string, CanvasPattern | null>>();

function getCachedLinePattern(
  ctx: CanvasRenderingContext2D,
  cacheKey: string,
  tileW: number,
  tileH: number,
  drawTile: (tCtx: CanvasRenderingContext2D) => void
): CanvasPattern | null {
  if (typeof document === 'undefined' || typeof ctx.createPattern !== 'function') {
    return null;
  }

  let ctxMap = patternCacheByCtx.get(ctx);
  if (!ctxMap) {
    ctxMap = new Map<string, CanvasPattern | null>();
    patternCacheByCtx.set(ctx, ctxMap);
  }

  if (ctxMap.has(cacheKey)) {
    return ctxMap.get(cacheKey) ?? null;
  }

  try {
    const tile = document.createElement('canvas');
    tile.width = Math.max(1, tileW);
    tile.height = Math.max(1, tileH);
    const tCtx = tile.getContext('2d');
    if (!tCtx) {
      ctxMap.set(cacheKey, null);
      return null;
    }
    drawTile(tCtx);
    const pattern = ctx.createPattern(tile, 'repeat');
    // Cap per-context pattern cache to avoid unbounded growth
    if (ctxMap.size >= 32) {
      const oldest = ctxMap.keys().next().value;
      if (oldest !== undefined) ctxMap.delete(oldest);
    }
    ctxMap.set(cacheKey, pattern);
    return pattern;
  } catch {
    ctxMap.set(cacheKey, null);
    return null;
  }
}

function fillHorizontalScanlines(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  step: number,
  color: string
): void {
  const safeStep = Math.max(2, Math.round(step));
  const pattern = getCachedLinePattern(
    ctx,
    `h|${safeStep}|${color}`,
    1,
    safeStep,
    (tCtx) => {
      tCtx.fillStyle = color;
      tCtx.fillRect(0, 0, 1, 1);
    }
  );

  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  ctx.fillStyle = color;
  for (let y = 0; y < height; y += safeStep) {
    ctx.fillRect(0, y, width, 1);
  }
}

function fillVerticalGridRules(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  step: number,
  color: string
): void {
  const safeStep = Math.max(2, Math.round(step));
  const pattern = getCachedLinePattern(
    ctx,
    `v|${safeStep}|${color}`,
    safeStep,
    1,
    (tCtx) => {
      tCtx.fillStyle = color;
      tCtx.fillRect(0, 0, 1, 1);
    }
  );

  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  ctx.fillStyle = color;
  for (let x = 0; x < width; x += safeStep) {
    ctx.fillRect(x, 0, 1, height);
  }
}

/**
 * Applies a non-destructive, palette-aware pixel-grid / dot-matrix / scanline
 * post-pass tuned to the room's Manor3DSpec and chosen visual setting.
 */
export function renderManorPixelationPass(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  spec: Manor3DSpec,
  blockConfig: PixelBlockConfig,
  mode: 'Simulated3D' | 'Vintage3D' | 'Hybrid',
  isNight: boolean = false
): void {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const step = Math.max(2, Math.round(blockConfig.blockSize));

  if (mode === 'Vintage3D') {
    // Authentic CRT aperture grille & warm sepia/amber phosphor tint
    ctx.fillStyle = isNight ? 'rgba(0, 8, 22, 0.14)' : 'rgba(28, 18, 6, 0.08)';
    ctx.fillRect(0, 0, width, height);

    fillHorizontalScanlines(ctx, width, height, step, 'rgba(0, 0, 0, 0.14)');

    // Subtle quantized corner vignette (WeakMap-cached per context & dimensions)
    const grad = getCachedLocalRadialGradient(
      ctx,
      `vintage_vignette|${width}x${height}`,
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.35,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72,
      [
        [0, 'rgba(0, 0, 0, 0)'],
        [1, 'rgba(0, 0, 0, 0.28)'],
      ]
    );
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else if (mode === 'Simulated3D') {
    // Crisp retro dot-matrix grid aligned to quantizePixelBlock step
    fillHorizontalScanlines(
      ctx,
      width,
      height,
      step,
      isNight ? 'rgba(0, 0, 0, 0.10)' : 'rgba(0, 0, 0, 0.06)'
    );
    fillVerticalGridRules(ctx, width, height, step * 2, 'rgba(255, 255, 255, 0.025)');
  } else {
    // Hybrid mode: ultra-clean micro-scanline optical clarity without muddying 3-D detail
    fillHorizontalScanlines(
      ctx,
      width,
      height,
      4,
      isNight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(0, 0, 0, 0.055)'
    );
  }

  ctx.restore();
}

export function createScientificManorPixelationModule(
  spec: Manor3DSpec,
  blockSize: number = 4
): ScientificManorPixelationModule {
  const blockConfig: PixelBlockConfig = {
    ...DEFAULT_PIXEL_BLOCK,
    blockSize,
    aspectRatio: 1,
  };

  const palette = [
    spec.floorPrimaryColor,
    spec.floorSecondaryColor,
    spec.wallColorDay,
    spec.wallColorNight,
    spec.trimColor,
    spec.lighting.ceilingColorDay,
  ] as const;

  return {
    name: `${spec.name} Pixelations`,
    spec,
    active: true,
    scale: blockSize,
    blockConfig,
    palette,
    quantizeCoordinate: (x, y) => quantizePixelBlock(x, y, blockConfig),
    applyRetroPass: (ctx, width, height, mode, isNight = false) => {
      renderManorPixelationPass(ctx, width, height, spec, blockConfig, mode, isNight);
    },
  };
}
