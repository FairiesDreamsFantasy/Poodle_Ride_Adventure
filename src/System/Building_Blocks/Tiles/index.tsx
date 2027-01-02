/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Tiles/index.tsx
 *
 * Canonical Architectural Tile Building Block.
 * Powered by BuildingBlockTileAI so every tile carries its own distinct color
 * identity and Day/Evening/Night/Sky lighting adaptation with zero hardcoding.
 */
import React from 'react';
import { GeneralTiles } from './General';
import { TilesAnimations } from './Animations';
import { Tiles2D } from './2-D';
import { Tiles3D } from './3-D';
import { TilesPolygons } from './Polygons';
import { TilesPixelations } from './Pixelations';
import { TilesGeometry } from './Geometry';
import { TilesColorPalette } from './Color_Palette';
import {
  BuildingBlockTileAI,
  CANONICAL_TILE_CATALOG,
  CanonicalTileSpec,
  LightingCondition,
} from '@/src/System/AI/In-Game/Category/Building_Blocks/Tiles';

export { BuildingBlockTileAI, CANONICAL_TILE_CATALOG };
export type { CanonicalTileSpec, LightingCondition };

export interface PerspectiveCheckeredFloorOptions {
  readonly primaryTileId: string;
  readonly secondaryTileId: string;
  readonly lighting: LightingCondition;
  readonly isElevatedLevel?: boolean;
  readonly depthBands?: number;
  readonly columns?: number;
  readonly perspectiveScale?: number;
  readonly drawGroutLines?: boolean;
}

/**
 * Renders a perspective-foreshortened checkered ceramic/stone tile floor.
 * Always renders full depth bands across SD, HD, and UHD for 100% artwork parity.
 */
export function drawPerspectiveCheckeredTileFloor(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizonY: number,
  options: PerspectiveCheckeredFloorOptions
): void {
  const {
    primaryTileId,
    secondaryTileId,
    lighting,
    isElevatedLevel = false,
    depthBands = 20,
    columns = 10,
    perspectiveScale = isElevatedLevel ? 300 : 500,
    drawGroutLines = false,
  } = options;

  const primaryColor = BuildingBlockTileAI.resolveTileColor(primaryTileId, lighting, isElevatedLevel);
  const secondaryColor = BuildingBlockTileAI.resolveTileColor(secondaryTileId, lighting, isElevatedLevel);
  const groutColor = BuildingBlockTileAI.resolveGroutColor(primaryTileId, lighting);
  const bands = BuildingBlockTileAI.computePerspectiveFloorBands(horizonY, height, depthBands, perspectiveScale);
  const safeCols = Math.max(2, Math.round(columns));

  ctx.save();
  for (const band of bands) {
    for (let x = 0; x < safeCols; x++) {
      const x1 = (x / safeCols) * width;
      const x2 = ((x + 1) / safeCols) * width;
      const isPrimary = (band.zIndex + x) % 2 === 0;
      ctx.fillStyle = isPrimary ? primaryColor : secondaryColor;
      ctx.fillRect(x1, band.yTop, x2 - x1 + 0.5, band.heightPx + 0.5);
    }
  }

  if (drawGroutLines) {
    ctx.strokeStyle = groutColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const band of bands) {
      ctx.moveTo(0, band.yTop);
      ctx.lineTo(width, band.yTop);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders a crisp 2-D orthographic tiled floor pattern for architectural blueprints.
 */
export function draw2DCheckeredTileFloor(
  ctx: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  primaryTileId: string,
  secondaryTileId: string,
  lighting: LightingCondition,
  isElevatedLevel: boolean = false
): void {
  const primaryColor = BuildingBlockTileAI.resolveTileColor(primaryTileId, lighting, isElevatedLevel);
  const secondaryColor = BuildingBlockTileAI.resolveTileColor(secondaryTileId, lighting, isElevatedLevel);
  const groutColor = BuildingBlockTileAI.resolveGroutColor(primaryTileId, lighting);
  const cellSize = Math.max(12, Math.min(28, Math.round(Math.min(rw, rh) / 14)));
  const cols = Math.ceil(rw / cellSize);
  const rows = Math.ceil(rh / cellSize);

  ctx.save();
  ctx.beginPath();
  ctx.rect(rx, ry, rw, rh);
  ctx.clip();

  ctx.fillStyle = primaryColor;
  ctx.fillRect(rx, ry, rw, rh);

  ctx.fillStyle = secondaryColor;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 2 === 1) {
        ctx.fillRect(rx + c * cellSize, ry + r * cellSize, cellSize, cellSize);
      }
    }
  }

  ctx.strokeStyle = groutColor;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  for (let c = 0; c <= cols; c++) {
    ctx.moveTo(rx + c * cellSize, ry);
    ctx.lineTo(rx + c * cellSize, ry + rh);
  }
  for (let r = 0; r <= rows; r++) {
    ctx.moveTo(rx, ry + r * cellSize);
    ctx.lineTo(rx + rw, ry + r * cellSize);
  }
  ctx.stroke();
  ctx.restore();
}

export const Tiles: React.FC<any> = (props) => {
  return (
    <GeneralTiles {...props}>
      <TilesAnimations {...props} />
      <Tiles2D {...props} />
      <Tiles3D {...props} />
      <TilesPolygons {...props} />
      <TilesPixelations {...props} />
      <TilesGeometry {...props} />
      <TilesColorPalette {...props} />
    </GeneralTiles>
  );
};
