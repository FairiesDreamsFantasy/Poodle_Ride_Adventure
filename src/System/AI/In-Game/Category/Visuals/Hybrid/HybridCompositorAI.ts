/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Visuals/Hybrid/HybridCompositorAI.ts
 *
 * Scientific Game-Wide Hybrid & Multi-Mode Visual Compositor.
 * Seamlessly blends 3-D perspective environments with:
 *  - Architectural Polygon facet/wireframe depth cues
 *  - Calibrated Pixelation / Retro scanline passes
 *  - Live 2-D Orthographic Blueprint Inset (in Hybrid mode)
 *  - 3DPlus Radial Bloom & Super3D micro-specular detail
 * Works universally across EVERY arena, manor, warp house, course, and world.
 */

import { GameState } from '@/src/System/Engine/Core/Types/GameState';
import { resolveManorVisualSuite } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ManorVisualSuiteRegistry';
import { ResolvedVisualPipelineConfig } from './VisualSettingsAI';

const bloomGradCache = new WeakMap<CanvasRenderingContext2D, { key: string; grad: CanvasGradient }>();

function getCachedBloomGradient(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isNight: boolean
): CanvasGradient {
  const key = `${width}x${height}|${isNight ? 1 : 0}`;
  const cached = bloomGradCache.get(ctx);
  if (cached && cached.key === key) {
    return cached.grad;
  }
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    50,
    width * 0.5,
    height * 0.5,
    width
  );
  grad.addColorStop(0, isNight ? 'rgba(147, 197, 253, 0.06)' : 'rgba(255, 192, 203, 0.055)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  bloomGradCache.set(ctx, { key, grad });
  return grad;
}

/**
 * Stage 1 (Pre-Character Scene Pass):
 * Applies architectural Polygon overlays, Pixelation/Retro/Vintage3D/Simulated3D passes,
 * 3DPlus atmospheric bloom, and Super3D micro-detail strictly to the ENVIRONMENT layer
 * BEFORE self-lit characters are rendered, ensuring lighting/vignettes/tints never darken
 * any character.
 */
export function applyEnvironmentVisualPass(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  pipeline: ResolvedVisualPipelineConfig,
  nowSeconds: number,
  isNight: boolean
): void {
  const suite = resolveManorVisualSuite(state.area);

  // 1. Architectural Polygon facet & crisp edge overlay (environment only)
  if (pipeline.enablePolygonOverlay) {
    suite.polygons.renderOverlay(ctx, width, height, {
      wireframeAlpha: pipeline.polygonWireframeAlpha,
      facetAlpha: pipeline.polygonFacetAlpha,
      isNight,
    });
  }

  // 2. Retro / Simulated3D / Vintage3D / Hybrid pixelation & scanline pass (environment only)
  if (pipeline.enablePixelationPass && pipeline.pixelationMode) {
    suite.pixelations.applyRetroPass(ctx, width, height, pipeline.pixelationMode, isNight);
  }

  // 3. 3DPlus / Super3D Radial Atmospheric Bloom (environment only — cached gradient)
  if (pipeline.enableBloom) {
    ctx.save();
    ctx.fillStyle = getCachedBloomGradient(ctx, width, height, isNight);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 4. Super3D Deterministic Specular Sparkle Field (environment only, zero Math.random jitter)
  if (pipeline.enableSuperDetail) {
    ctx.save();
    ctx.globalAlpha = isNight ? 0.09 : 0.055;
    ctx.fillStyle = '#ffffff';
    const count = 48;
    for (let i = 0; i < count; i++) {
      // Golden-ratio quasi-random Halton distribution gently drifting over time
      const u = ((i * 0.61803398875 + nowSeconds * 0.015) % 1 + 1) % 1;
      const v = ((i * 0.38196601125 + Math.sin(nowSeconds * 0.4 + i) * 0.02) % 1 + 1) % 1;
      ctx.fillRect(u * width, v * height, 1.5, 1.5);
    }
    ctx.restore();
  }
}

const hybridInsetCacheByCtx = new WeakMap<
  CanvasRenderingContext2D,
  { canvas: HTMLCanvasElement; key: string }
>();

function drawCachedHybridInset(
  ctx: CanvasRenderingContext2D,
  insetW: number,
  insetH: number,
  state: GameState,
  nowSeconds: number,
  isNight: boolean,
  suite: ReturnType<typeof resolveManorVisualSuite>
): void {
  if (typeof document === 'undefined' || typeof ctx.drawImage !== 'function') {
    suite.twoD.render(ctx, insetW, insetH, state, nowSeconds);
    return;
  }

  const key = `${suite.spec.name}|${insetW}x${insetH}|${state.area}|${state.level}|${state.direction}|${Math.round(state.gridX)}|${Math.round(state.gridY)}|${Math.round(state.rotation)}|${isNight ? 1 : 0}`;
  let entry = hybridInsetCacheByCtx.get(ctx);
  if (!entry) {
    const off = document.createElement('canvas');
    off.width = insetW;
    off.height = insetH;
    entry = { canvas: off, key: '' };
    hybridInsetCacheByCtx.set(ctx, entry);
  }

  if (entry.key !== key) {
    if (entry.canvas.width !== insetW || entry.canvas.height !== insetH) {
      entry.canvas.width = insetW;
      entry.canvas.height = insetH;
    }
    const oCtx = entry.canvas.getContext('2d');
    if (oCtx) {
      oCtx.clearRect(0, 0, insetW, insetH);
      suite.twoD.render(oCtx, insetW, insetH, state, nowSeconds);
      entry.key = key;
    } else {
      suite.twoD.render(ctx, insetW, insetH, state, nowSeconds);
      return;
    }
  }

  ctx.drawImage(entry.canvas, 0, 0, insetW, insetH);
}

/**
 * Stage 3 (Post-Character Foreground Overlays):
 * Renders non-dimming foreground HUD widgets such as the Game-Wide Hybrid
 * 2-D Orthographic Architectural Blueprint Inset in the bottom-right corner.
 */
export function applyForegroundHudOverlays(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  pipeline: ResolvedVisualPipelineConfig,
  nowSeconds: number,
  isNight: boolean
): void {
  if (!pipeline.enableHybridBlueprintInset) return;

  const suite = resolveManorVisualSuite(state.area);
  const insetW = Math.round(Math.min(260, Math.max(168, width * 0.175)));
  const insetH = Math.round(insetW * 0.72);
  const margin = 16;
  const ix = width - insetW - margin;
  const iy = height - insetH - margin;

  ctx.save();
  // Translucent dark architectural frame
  ctx.fillStyle = isNight ? 'rgba(4, 8, 18, 0.84)' : 'rgba(12, 16, 24, 0.80)';
  ctx.fillRect(ix - 4, iy - 4, insetW + 8, insetH + 8);

  ctx.translate(ix, iy);
  ctx.globalAlpha = 0.92;
  drawCachedHybridInset(ctx, insetW, insetH, state, nowSeconds, isNight, suite);
  ctx.globalAlpha = 1;

  // Gold/emerald Hybrid precision border
  ctx.strokeStyle = isNight ? 'rgba(96, 165, 250, 0.85)' : 'rgba(212, 175, 55, 0.9)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, insetW, insetH);

  // Compact Hybrid caption
  ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
  ctx.fillRect(2, insetH - 18, insetW - 4, 16);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`HYBRID 2-D/3-D: ${suite.spec.name}`, 6, insetH - 6);
  ctx.restore();
}

/**
 * Backward-compatible combined visual post-pass helper used by standalone HybridBlend tools.
 */
export function applyVisualModePostPass(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  pipeline: ResolvedVisualPipelineConfig,
  nowSeconds: number,
  isNight: boolean
): void {
  applyEnvironmentVisualPass(ctx, width, height, state, pipeline, nowSeconds, isNight);
  applyForegroundHudOverlays(ctx, width, height, state, pipeline, nowSeconds, isNight);
}
