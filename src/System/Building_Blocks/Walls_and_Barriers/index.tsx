/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Walls_and_Barriers/index.tsx
 *
 * Finalized, Flattened Canonical Walls & Barriers Building Block.
 * Consolidates Crafted Wall Definitions, Procedural Interior/Mahogany Wall Helpers,
 * and re-exports the protected canonical Barriers engine (Rhino Ramp Safety Barrier,
 * 7-foot Brass-Railed Perimeter Glass Barriers, Rainbow Striped Walls, 20x20 Mirror Wall).
 */
import React from 'react';

export interface CraftedWallDefinition {
  id: string;
  name: string;
  material: 'Rainbow_Glass' | 'Solid_Wood_990' | 'Glass_Barrier' | 'Steel_Framed' | 'Mahogany_Paneling';
  color: string;
  description: string;
}

export const CRAFTED_WALLS: Record<string, CraftedWallDefinition> = {
  FoyerRainbowWall: {
    id: 'foyer_rainbow_wall',
    name: 'Foyer Rainbow Striped Wall',
    material: 'Rainbow_Glass',
    color: '#ff00ff',
    description: 'Rainbow striped aesthetic wall for grand foyers and meditation spaces.',
  },
  MeditationWoodWall: {
    id: 'meditation_wood_wall',
    name: '990ft Solid Wood Wall Segment',
    material: 'Solid_Wood_990',
    color: '#4b2e19',
    description: '990-foot segment of solid polished mahogany flanking the 20ft central sliding doors.',
  },
  CellarEntranceSquareMirrorWall: {
    id: 'cellar_entrance_square_mirror_wall',
    name: 'Exterior Cellar Ramp Entrance Wall with 20x20 Square Mirror on Blue and Black Triangles',
    material: 'Glass_Barrier',
    color: '#e2e8f0',
    description:
      'Exterior structural wall of the Cellar Ramp entrance featuring a blue and black triangular pattern (X20, Y1340-1360) mounting a framed 20-foot by 20-foot square mirror reflecting the Floor Foyer.',
  },
  LivingQuartersMahoganyWall: {
    id: 'living_quarters_mahogany_wall',
    name: 'Employees Living Quarters Mahogany Partition & Corridor Paneling',
    material: 'Mahogany_Paneling',
    color: '#4e3629',
    description: 'Warm polished mahogany interior corridor and private chamber partition walls.',
  },
};

export interface WallSegment2D {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly fillColor?: string;
  readonly trimColor?: string;
}

/**
 * Renders an array of architectural interior wall segments in 2-D orthographic view.
 */
export function drawArchitecturalWalls2D(
  ctx: CanvasRenderingContext2D,
  segments: readonly WallSegment2D[],
  defaultFill: string = '#4e3629',
  defaultTrim: string = '#2d1c13'
): void {
  ctx.save();
  for (const seg of segments) {
    ctx.fillStyle = seg.fillColor ?? defaultFill;
    ctx.fillRect(seg.x, seg.y, seg.w, seg.h);
    ctx.strokeStyle = seg.trimColor ?? defaultTrim;
    ctx.lineWidth = 1;
    ctx.strokeRect(seg.x, seg.y, seg.w, seg.h);
  }
  ctx.restore();
}

export const Wall: React.FC<any> = (props) => <div id="wall-general">{props.children}</div>;
export const WallsAndBarriers: React.FC<any> = (props) => (
  <div id="walls-and-barriers-general">{props.children}</div>
);

export * from './Barriers';
export default CRAFTED_WALLS;
