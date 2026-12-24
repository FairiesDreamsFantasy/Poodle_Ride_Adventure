/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { BuildingBlock } from '../../../../Building_Blocks/BlocksConstants';

/**
 * Graphical Renderer General Systems.
 */

export function drawBuildingBlock(
  ctx: CanvasRenderingContext2D,
  block: BuildingBlock,
  x: number,
  y: number,
  scale: number = 1
) {
  const { width, height } = block.dimensions;
  const drawWidth = width * scale;
  const drawHeight = height * scale;

  ctx.save();
  ctx.translate(x, y);

  if (block.color) {
    ctx.fillStyle = block.color;
  } else {
    // Default fallback colors by type
    switch (block.type) {
      case 'Brick': ctx.fillStyle = '#b35d4d'; break;
      case 'Glass': ctx.fillStyle = 'rgba(200, 230, 255, 0.4)'; break;
      case 'Metal': ctx.fillStyle = '#888888'; break;
      case 'Panel': ctx.fillStyle = '#4a2c2a'; break;
      case 'Tile': ctx.fillStyle = '#ffffff'; break;
    }
  }

  // Draw the main shape
  ctx.fillRect(-drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);

  // Add detail based on type
  if (block.type === 'Brick') {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(-drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  } else if (block.type === 'Tile') {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.lineWidth = 1;
    ctx.strokeRect(-drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  } else if (block.type === 'Glass') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-drawWidth / 2 + 5, -drawHeight / 2 + 5);
    ctx.lineTo(-drawWidth / 2 + 15, -drawHeight / 2 + 15);
    ctx.stroke();
  } else if (block.type === 'Metal') {
    const gradient = ctx.createLinearGradient(-drawWidth / 2, 0, drawWidth / 2, 0);
    gradient.addColorStop(0, 'rgba(0,0,0,0.2)');
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.2)');
    gradient.addColorStop(1, 'rgba(0,0,0,0.2)');
    ctx.fillStyle = gradient;
    ctx.fillRect(-drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  }

  ctx.restore();
}

/**
 * Draws a grid of tiles for flooring using a cached offscreen CanvasPattern
 * (O(1) single fillRect per frame instead of thousands of save/translate/fillRect calls).
 */
const MAX_FLOOR_PATTERNS_PER_CTX = 24;
const floorPatternCacheByCtx = new WeakMap<CanvasRenderingContext2D, Map<string, CanvasPattern | null>>();

function getCachedFloorTilePattern(
  ctx: CanvasRenderingContext2D,
  tileBlock: BuildingBlock,
  tilePixelWidth: number,
  tilePixelHeight: number,
  scale: number
): CanvasPattern | null {
  if (typeof document === 'undefined' || typeof ctx.createPattern !== 'function') {
    return null;
  }

  const w = Math.max(1, Math.round(tilePixelWidth));
  const h = Math.max(1, Math.round(tilePixelHeight));
  const key = `${tileBlock.id}|${tileBlock.type}|${tileBlock.color ?? ''}|${w}x${h}`;

  let ctxMap = floorPatternCacheByCtx.get(ctx);
  if (!ctxMap) {
    ctxMap = new Map<string, CanvasPattern | null>();
    floorPatternCacheByCtx.set(ctx, ctxMap);
  }

  if (ctxMap.has(key)) {
    return ctxMap.get(key) ?? null;
  }

  try {
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const oCtx = off.getContext('2d');
    if (!oCtx) {
      ctxMap.set(key, null);
      return null;
    }
    drawBuildingBlock(oCtx, tileBlock, w / 2, h / 2, scale);
    const pattern = ctx.createPattern(off, 'repeat');
    if (ctxMap.size >= MAX_FLOOR_PATTERNS_PER_CTX) {
      const oldest = ctxMap.keys().next().value;
      if (oldest !== undefined) ctxMap.delete(oldest);
    }
    ctxMap.set(key, pattern);
    return pattern;
  } catch {
    ctxMap.set(key, null);
    return null;
  }
}

export function drawFloorTiling(
  ctx: CanvasRenderingContext2D,
  tileBlock: BuildingBlock,
  canvasWidth: number,
  canvasHeight: number,
  scrollX: number = 0,
  scrollY: number = 0,
  scale: number = 20
) {
  const { width, height } = tileBlock.dimensions;
  const tilePixelWidth = width * scale;
  const tilePixelHeight = height * scale;

  if (tilePixelWidth <= 0 || tilePixelHeight <= 0 || canvasWidth <= 0 || canvasHeight <= 0) {
    return;
  }

  const pattern = getCachedFloorTilePattern(ctx, tileBlock, tilePixelWidth, tilePixelHeight, scale);
  if (pattern) {
    const offsetX = ((scrollX % tilePixelWidth) + tilePixelWidth) % tilePixelWidth;
    const offsetY = ((scrollY % tilePixelHeight) + tilePixelHeight) % tilePixelHeight;
    ctx.save();
    ctx.translate(offsetX - tilePixelWidth, offsetY - tilePixelHeight);
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, canvasWidth + tilePixelWidth, canvasHeight + tilePixelHeight);
    ctx.restore();
    return;
  }

  // Fallback for environments without offscreen canvas / createPattern (no per-tile save/restore)
  const startX = (scrollX % tilePixelWidth) - tilePixelWidth;
  const startY = (scrollY % tilePixelHeight) - tilePixelHeight;

  let fillColor = tileBlock.color;
  if (!fillColor) {
    switch (tileBlock.type) {
      case 'Brick': fillColor = '#b35d4d'; break;
      case 'Glass': fillColor = 'rgba(200, 230, 255, 0.4)'; break;
      case 'Metal': fillColor = '#888888'; break;
      case 'Panel': fillColor = '#4a2c2a'; break;
      case 'Tile': fillColor = '#ffffff'; break;
    }
  }

  ctx.save();
  ctx.fillStyle = fillColor || '#ffffff';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  if (tileBlock.type === 'Brick' || tileBlock.type === 'Tile') {
    ctx.strokeStyle = tileBlock.type === 'Brick' ? 'rgba(0, 0, 0, 0.1)' : 'rgba(0, 0, 0, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = startX; x < canvasWidth + tilePixelWidth; x += tilePixelWidth) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvasHeight);
    }
    for (let y = startY; y < canvasHeight + tilePixelHeight; y += tilePixelHeight) {
      ctx.moveTo(0, y);
      ctx.lineTo(canvasWidth, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
