/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Skylights/index.tsx
 *
 * Canonical Architectural Skylights Building Block.
 * Powered by BuildingBlockSkylightAI for true solid-white skylight ceilings
 * (such as Rasta-Manor Floor Foyer's 75 skylights) and 2-D blueprint skylight guides.
 */
import React from 'react';
import { GeneralSkylights } from './General';
import { SkylightsAnimations } from './Animations';
import { Skylights2D } from './2-D';
import { Skylights3D } from './3-D';
import { SkylightsPolygons } from './Polygons';
import { SkylightsPixelations } from './Pixelations';
import { SkylightsGeometry } from './Geometry';
import { SkylightsColorPalette } from './Color_Palette';
import {
  BuildingBlockSkylightAI,
  CANONICAL_SKYLIGHT_SPECS,
  SkylightSpec,
  ProjectedSkylightPane,
} from '@/src/System/AI/In-Game/Category/Building_Blocks/Skylights';
import { BuildingBlockLightingAI } from '@/src/System/AI/In-Game/Category/Building_Blocks/Lighting';
import { LightingCondition } from '@/src/System/AI/In-Game/Category/Building_Blocks/Tiles';

export { BuildingBlockSkylightAI, CANONICAL_SKYLIGHT_SPECS };
export type { SkylightSpec, ProjectedSkylightPane };

/**
 * Renders a solid architectural ceiling plane (white in daytime, calibrated at evening/night)
 * embedded with perspective-projected framed skylights.
 */
export function drawPerspectiveSkylightCeiling(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  lighting: LightingCondition,
  options?: {
    readonly specId?: string;
    readonly skylightCount?: number;
    readonly ceilingColorDay?: string;
    readonly ceilingColorEvening?: string;
    readonly ceilingColorNight?: string;
    readonly depthBands?: number;
  }
): void {
  const lightProfile = BuildingBlockLightingAI.resolveRoomLightProfile(lighting, {
    ceilingDay: options?.ceilingColorDay ?? '#f8f9fa',
    ceilingEvening: options?.ceilingColorEvening ?? '#d5dbe6',
    ceilingNight: options?.ceilingColorNight ?? '#192030',
  });
  const depthBands = Math.max(8, options?.depthBands ?? 20);

  ctx.save();
  // Perspective architectural ceiling bands (solid bright white in Day mode)
  for (let z = depthBands; z > 0; z--) {
    const y1 = horizonY - (1 / z) * 500;
    const y2 = z === 1 ? 0 : horizonY - (1 / (z - 1)) * 500;
    const h = Math.max(0.5, y1 - y2);
    ctx.fillStyle = z % 2 === 0 ? lightProfile.ceilingColor : lightProfile.ceilingBandSecondary;
    ctx.fillRect(0, y2, width, h + 0.5);
  }

  // Perspective skylight bay array
  const panes = BuildingBlockSkylightAI.projectPerspectiveSkylights(
    width,
    horizonY,
    lighting,
    options?.specId ?? 'rasta_manor_foyer_75',
    options?.skylightCount
  );

  for (const pane of panes) {
    ctx.fillStyle = pane.skyFill;
    ctx.fillRect(pane.x, pane.y, pane.width, pane.height);

    // Subtle glass mullion & daylight sheen
    ctx.fillStyle = `rgba(255, 255, 255, ${pane.sheenAlpha})`;
    ctx.beginPath();
    ctx.moveTo(pane.x, pane.y);
    ctx.lineTo(pane.x + pane.width * 0.42, pane.y);
    ctx.lineTo(pane.x + pane.width * 0.16, pane.y + pane.height);
    ctx.lineTo(pane.x, pane.y + pane.height);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = pane.frameStroke;
    ctx.lineWidth = Math.max(1.25, 2.2 - pane.rowIndex * 0.35);
    ctx.strokeRect(pane.x, pane.y, pane.width, pane.height);

    // Center cross-mullion
    ctx.beginPath();
    ctx.moveTo(pane.x + pane.width * 0.5, pane.y);
    ctx.lineTo(pane.x + pane.width * 0.5, pane.y + pane.height);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders clean 2-D orthographic skylight bay indicators onto room blueprints.
 */
export function draw2DSkylightGuides(
  ctx: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  lighting: LightingCondition,
  rows: number = 3,
  cols: number = 5
): void {
  ctx.save();
  ctx.strokeStyle = lighting === 'Night' ? 'rgba(147, 197, 253, 0.25)' : 'rgba(212, 175, 55, 0.45)';
  ctx.fillStyle = lighting === 'Night' ? 'rgba(30, 58, 138, 0.16)' : 'rgba(186, 230, 253, 0.22)';
  ctx.lineWidth = 1;

  const padX = rw * 0.14;
  const padY = rh * 0.14;
  const innerW = rw - padX * 2;
  const innerH = rh - padY * 2;
  const cellW = innerW / cols;
  const cellH = innerH / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sx = rx + padX + c * cellW + cellW * 0.2;
      const sy = ry + padY + r * cellH + cellH * 0.22;
      const sw = cellW * 0.6;
      const sh = cellH * 0.56;
      ctx.fillRect(sx, sy, sw, sh);
      ctx.strokeRect(sx, sy, sw, sh);
    }
  }
  ctx.restore();
}

export const Skylights: React.FC<any> = (props) => {
  return (
    <GeneralSkylights {...props}>
      <SkylightsAnimations {...props} />
      <Skylights2D {...props} />
      <Skylights3D {...props} />
      <SkylightsPolygons {...props} />
      <SkylightsPixelations {...props} />
      <SkylightsGeometry {...props} />
      <SkylightsColorPalette {...props} />
    </GeneralSkylights>
  );
};
