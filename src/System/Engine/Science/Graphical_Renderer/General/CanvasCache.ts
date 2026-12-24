/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Shared Canvas Caching & Zero-Blur Glow Primitives.
 * Uses WeakMap keyed by CanvasRenderingContext2D so entries are GC-safe
 * when a canvas context is destroyed, and provides deterministic seeded PRNG
 * for precomputing static architectural/star/fur geometry outside render loops.
 */

const MAX_CACHE_ENTRIES_PER_CTX = 64;
const MAX_PATTERN_ENTRIES_PER_CTX = 32;

const gradientCacheByCtx = new WeakMap<CanvasRenderingContext2D, Map<string, CanvasGradient>>();
const patternCacheByCtx = new WeakMap<CanvasRenderingContext2D, Map<string, CanvasPattern>>();
const activeCacheRefs = new Set<WeakRef<Map<string, any>>>();

function trackCacheMap(map: Map<string, any>): void {
  if (typeof WeakRef !== 'undefined') {
    activeCacheRefs.add(new WeakRef(map));
  }
}

function getContextGradientMap(ctx: CanvasRenderingContext2D): Map<string, CanvasGradient> {
  let map = gradientCacheByCtx.get(ctx);
  if (!map) {
    map = new Map<string, CanvasGradient>();
    gradientCacheByCtx.set(ctx, map);
    trackCacheMap(map);
  }
  return map;
}

function getContextPatternMap(ctx: CanvasRenderingContext2D): Map<string, CanvasPattern> {
  let map = patternCacheByCtx.get(ctx);
  if (!map) {
    map = new Map<string, CanvasPattern>();
    patternCacheByCtx.set(ctx, map);
    trackCacheMap(map);
  }
  return map;
}

function storeGradient(map: Map<string, CanvasGradient>, key: string, grad: CanvasGradient): CanvasGradient {
  if (map.size >= MAX_CACHE_ENTRIES_PER_CTX) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
  map.set(key, grad);
  return grad;
}

/**
 * Returns a cached CanvasPattern built from an offscreen tile canvas.
 * Turns thousands of repeating fillRect/strokeRect calls into 1 single GPU/Skia fillRect.
 */
export function getCachedTilePattern(
  ctx: CanvasRenderingContext2D,
  key: string,
  tileWidth: number,
  tileHeight: number,
  drawTile: (tileCtx: CanvasRenderingContext2D, w: number, h: number) => void
): CanvasPattern | null {
  const map = getContextPatternMap(ctx);
  const existing = map.get(key);
  if (existing) return existing;

  if (typeof document === 'undefined' || typeof ctx.createPattern !== 'function') {
    return null;
  }
  const w = Math.max(2, Math.round(tileWidth));
  const h = Math.max(2, Math.round(tileHeight));
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const offCtx = off.getContext('2d');
  if (!offCtx) return null;

  drawTile(offCtx, w, h);
  const pattern = ctx.createPattern(off, 'repeat');
  if (!pattern) return null;

  if (map.size >= MAX_PATTERN_ENTRIES_PER_CTX) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
  map.set(key, pattern);
  return pattern;
}

/**
 * Trims live CanvasGradient / CanvasPattern caches under RAM pressure.
 * Called by Hardware Virtualization RAM.optimize() for real memory reclamation.
 */
export function trimCanvasCaches(maxRetainedPerMap: number = 16): number {
  let evicted = 0;
  for (const ref of activeCacheRefs) {
    const map = ref.deref();
    if (!map) {
      activeCacheRefs.delete(ref);
      continue;
    }
    while (map.size > maxRetainedPerMap) {
      const oldest = map.keys().next().value;
      if (oldest === undefined) break;
      map.delete(oldest);
      evicted++;
    }
  }
  return evicted;
}

export function getCanvasCacheStats(): { activeMaps: number; totalEntries: number } {
  let activeMaps = 0;
  let totalEntries = 0;
  for (const ref of activeCacheRefs) {
    const map = ref.deref();
    if (!map) {
      activeCacheRefs.delete(ref);
      continue;
    }
    activeMaps++;
    totalEntries += map.size;
  }
  return { activeMaps, totalEntries };
}

/**
 * Returns a cached radial gradient scoped to the canvas context.
 * Callers draw in local coordinates (via ctx.translate) so the same gradient
 * object is reused every frame regardless of bounce, lean, or position.
 */
export function getCachedLocalRadialGradient(
  ctx: CanvasRenderingContext2D,
  key: string,
  x0: number,
  y0: number,
  r0: number,
  x1: number,
  y1: number,
  r1: number,
  stops: ReadonlyArray<readonly [number, string]>
): CanvasGradient {
  const map = getContextGradientMap(ctx);
  const existing = map.get(key);
  if (existing) return existing;
  const grad = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  for (let i = 0; i < stops.length; i++) {
    grad.addColorStop(stops[i][0], stops[i][1]);
  }
  return storeGradient(map, key, grad);
}

/**
 * Returns a cached linear gradient scoped to the canvas context.
 */
export function getCachedLocalLinearGradient(
  ctx: CanvasRenderingContext2D,
  key: string,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: ReadonlyArray<readonly [number, string]>
): CanvasGradient {
  const map = getContextGradientMap(ctx);
  const existing = map.get(key);
  if (existing) return existing;
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  for (let i = 0; i < stops.length; i++) {
    grad.addColorStop(stops[i][0], stops[i][1]);
  }
  return storeGradient(map, key, grad);
}

/**
 * Draws a crisp glowing circle using layered radial/alpha fill instead of
 * expensive per-draw Gaussian ctx.shadowBlur rasterizer stalls.
 */
export function drawSoftGlowCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  coreRadius: number,
  haloRadius: number,
  coreColor: string,
  haloColorInner: string,
  haloColorOuter: string = 'rgba(255, 255, 255, 0)'
): void {
  const safeHalo = Math.max(coreRadius + 1, haloRadius);
  const key = `glow|${safeHalo.toFixed(1)}|${haloColorInner}|${haloColorOuter}`;
  const haloGrad = getCachedLocalRadialGradient(
    ctx,
    key,
    0,
    0,
    0,
    0,
    0,
    safeHalo,
    [
      [0, haloColorInner],
      [0.45, haloColorInner],
      [1, haloColorOuter],
    ]
  );

  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(0, 0, safeHalo, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = coreColor;
  ctx.beginPath();
  ctx.arc(0, 0, coreRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Deterministic Xorshift32 PRNG factory for precomputing static architectural
 * silhouettes, stars, windows, and fur textures once at module load.
 */
export function createSeededPRNG(seed: number = 0x9e3779b9): () => number {
  let state = seed | 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}
