/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Pink House Foyer Logic and Renderer
 * [PRESERVED ARTISTIC CRAFT]
 */
import { GameState } from '@/src/System/Engine/Core/Types';
import {
  getCachedLocalLinearGradient,
  getCachedLocalRadialGradient,
  getCachedTilePattern,
} from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

export function drawPinkHouseFoyer(ctx: CanvasRenderingContext2D, width: number, height: number, state: GameState, time: number) {
  const scale = width / 500; // Based on 500x500 dimensions
  
  // 1. Optimized Ceramic Tiles: Blue and Light-Yellow Checkerboard via cached CanvasPattern
  // [CRAFTSMANSHIP]: Special 2-D rendering to reduce CPU usage.
  const tileSize = Math.max(4, Math.round(50 * scale));
  const tilePattern = getCachedTilePattern(
    ctx,
    `pink_foyer_tiles_${tileSize}`,
    tileSize * 2,
    tileSize * 2,
    (pCtx, pw, ph) => {
      const halfW = pw / 2;
      const halfH = ph / 2;
      pCtx.fillStyle = '#add8e6';
      pCtx.fillRect(0, 0, halfW, halfH);
      pCtx.fillRect(halfW, halfH, halfW, halfH);
      pCtx.fillStyle = '#fffacd';
      pCtx.fillRect(halfW, 0, halfW, halfH);
      pCtx.fillRect(0, halfH, halfW, halfH);
      pCtx.strokeStyle = '#ff00ff';
      pCtx.lineWidth = Math.max(0.5, 0.5 * scale);
      pCtx.strokeRect(0, 0, halfW, halfH);
      pCtx.strokeRect(halfW, 0, halfW, halfH);
      pCtx.strokeRect(0, halfH, halfW, halfH);
      pCtx.strokeRect(halfW, halfH, halfW, halfH);
    }
  );
  if (tilePattern) {
    ctx.fillStyle = tilePattern;
    ctx.fillRect(0, 0, width, height);
  } else {
    ctx.fillStyle = '#add8e6';
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Walls: Light blue sky with yellow horizon and white pyramids
  // [TARSIS EFFECT]: Distant wall rendering with depth.
  ctx.save();
  // North Wall Tarsis Effect (Fade out distant parts to save processing/visual clutter)
  const distantFade = getCachedLocalLinearGradient(ctx, 'pink_foyer_distant_fade', 0, 0, 0, height * 0.15, [
    [0, 'rgba(255, 0, 255, 0.2)'],
    [0.8, 'rgba(255, 0, 255, 0)'],
  ]);
  ctx.fillStyle = distantFade;
  ctx.fillRect(0, 0, width, height * 0.15);

  ctx.globalAlpha = 0.4;
  ctx.fillStyle = '#87ceeb';
  ctx.fillRect(0, 0, width, height * 0.1); 
  
  // Horizon Line
  ctx.fillStyle = '#ffff00';
  ctx.fillRect(0, height * 0.1, width, 3 * scale);
  
  // Pyramids (Optimized count)
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 3; i++) {
    const px = (i * 180 + 50) * scale;
    ctx.beginPath();
    ctx.moveTo(px, height * 0.1);
    ctx.lineTo(px + 40 * scale, height * 0.04);
    ctx.lineTo(px + 80 * scale, height * 0.1);
    ctx.fill();
  }
  ctx.restore();

  // 3. Realistic Tarsis Depth Effect (Forward towards Tea Room)
  // This resembles a real-world depth effect to ensure immersion without RAM spikes.
  const depthGrad = getCachedLocalLinearGradient(ctx, 'pink_foyer_depth', 0, 0, 0, height * 0.3, [
    [0, 'rgba(173, 216, 230, 0.5)'],
    [1, 'rgba(255, 255, 255, 0)'],
  ]);
  ctx.fillStyle = depthGrad;
  ctx.fillRect(0, 0, width, height * 0.3);

  // 4. Mirror Finish and LED Glow
  const glow = getCachedLocalRadialGradient(
    ctx,
    'pink_foyer_glow',
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    width,
    [
      [0, 'rgba(255, 255, 255, 0.15)'],
      [1, 'rgba(255, 255, 255, 0)'],
    ]
  );
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
}
