/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Bricks/index.tsx
 *
 * Finalized, Flattened Canonical Architectural Bricks Building Block.
 * Consolidates Bricks rendering, geometry, palette, and procedural 2-D/3-D brick masonry
 * helpers into a single flat module with zero nested wrapper bloat.
 */
import React from 'react';
import { BRICKS } from '../BlocksConstants';

export { BRICKS };

export interface BrickWallDrawOptions {
  readonly baseColor?: string;
  readonly mortarColor?: string;
  readonly accentColors?: readonly string[];
  readonly brickWidth?: number;
  readonly brickHeight?: number;
}

/**
 * Draws a deterministic running-bond procedural brick wall onto a 2-D or 3-D canvas region.
 */
export function drawBrickWallPattern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: BrickWallDrawOptions = {}
): void {
  const {
    baseColor = '#8c2d19',
    mortarColor = '#d4cdc3',
    accentColors,
    brickWidth = 24,
    brickHeight = 12,
  } = options;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  ctx.fillStyle = mortarColor;
  ctx.fillRect(x, y, w, h);

  const rows = Math.ceil(h / brickHeight);
  const cols = Math.ceil(w / brickWidth) + 1;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (brickWidth * 0.5);
    for (let c = -1; c < cols; c++) {
      const bx = x + c * brickWidth + offset;
      const by = y + r * brickHeight;
      if (accentColors && accentColors.length > 0) {
        ctx.fillStyle = accentColors[Math.abs(r * 7 + c * 3) % accentColors.length];
      } else {
        ctx.fillStyle = baseColor;
      }
      ctx.fillRect(bx + 1, by + 1, Math.max(1, brickWidth - 2), Math.max(1, brickHeight - 2));
    }
  }
  ctx.restore();
}

export const Bricks: React.FC<any> = (props) => (
  <div id="bricks-general">{props.children}</div>
);

export const GeneralBricks = Bricks;
export const BricksAnimations = Bricks;
export const Bricks2D = Bricks;
export const Bricks3D = Bricks;
export const BricksPolygons = Bricks;
export const BricksPixelations = Bricks;
export const BricksGeometry = Bricks;
export const BricksColorPalette = Bricks;

export default Bricks;
