/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/1st_Floor/The_Grand_Gym/index.tsx
 *
 * Finalized, Flattened Rasta-Manor The Grand Gym Module (2000x2000).
 * Aligns 2-D and 3-D architectural representations strictly to white ceramic tile
 * flooring with vibrant orange (#ff8c00) borders, white walls adorned with shiny
 * colorful circles, a 2000ft South spectator bench row, South windows overlooking
 * Meditation Hall's Library, and a North pixelated Outer Space archway:
 * - Flooring: `ceramic_tile_white` (`TILES`) + `#ff8c00` orange grid
 * - Walls & Panels: `WALL_PANELS` (`padded_panel_gym`)
 * - Furniture: South spectator bench row (`drawSpectatorBench2D`)
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { TILES, WALL_PANELS } from '@/src/System/Building_Blocks/BlocksConstants';
import { drawSpectatorBench2D } from '@/src/System/Items/Objects/Furniture';
import { drawFloorTiling } from '@/src/System/Engine/Science/Graphical_Renderer/General';
import { createSeededPRNG } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';
import {
  GYM_WIDTH,
  GYM_HEIGHT,
  TO_ARCADE_X_MIN,
  TO_ARCADE_X_MAX,
  TO_ARCADE_Y,
  TO_DRESSAGE_X,
  TO_DRESSAGE_Y_MIN,
  TO_DRESSAGE_Y_MAX,
  GYM_DESCRIPTIONS,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/1st_Floor/The_Grand_Gym';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export {
  GYM_WIDTH,
  GYM_HEIGHT,
  TO_ARCADE_X_MIN,
  TO_ARCADE_X_MAX,
  TO_ARCADE_Y,
  TO_DRESSAGE_X,
  TO_DRESSAGE_Y_MIN,
  TO_DRESSAGE_Y_MAX,
  GYM_DESCRIPTIONS,
};

const GYM_CIRCLE_COLORS = ['#ff00ff', '#00ffff', '#ffff00', '#ff0000', '#00ff00'] as const;
const GYM_CIRCLE_PRNG = createSeededPRNG(0x47524e44);
const GYM_WALL_CIRCLES = Array.from({ length: 100 }, (_, i) => ({
  u: GYM_CIRCLE_PRNG(),
  v: GYM_CIRCLE_PRNG(),
  color: GYM_CIRCLE_COLORS[i % GYM_CIRCLE_COLORS.length],
}));

export const TheGrandGym3D = createScientificManor3DModule({
  id: 'TheGrandGym',
  name: 'The Grand Gym 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 34,
  floorPattern: 'ceramic_white',
  floorPrimaryColor: '#ffffff',
  floorSecondaryColor: '#ff8c00',
  wallColorDay: '#ffffff',
  wallColorNight: '#1e2430',
  trimColor: '#ff8c00',
  lighting: {
    ambientDay: '#ffffff',
    ambientNight: '#171c26',
    ceilingColorDay: '#f8fafc',
    ceilingColorNight: '#121620',
    lampCount: 8,
    lampColors: ['#ffffff', '#ffedd5'],
    skylightCount: 24,
  },
  features: [
    { wall: 'North', kind: 'archway', label: 'Outer Space Pixelated Archway to West Grand Arcade', primaryColor: '#020617', accentColor: '#38bdf8' },
    { wall: 'West', kind: 'archway', label: 'Narrow Dressage Gym Equestrian Archway', primaryColor: '#d4af37' },
    { wall: 'South', kind: 'window_row', label: '2000ft Spectator Benches & Library Viewing Windows', primaryColor: '#bae6fd', accentColor: '#1e3a5f', count: 6 },
    { wall: 'East', kind: 'pillar_row', label: 'Padded Gym Wall Panels & Shiny Circle Mural', primaryColor: '#ffffff', accentColor: '#ff00ff', count: 6 },
  ],
});

export const TheGrandGym2D = createScientificManor2DModule(TheGrandGym3D.spec);
export const TheGrandGymPolygons = createScientificManorPolygonModule(TheGrandGym3D.spec);
export const TheGrandGymPixelations = createScientificManorPixelationModule(TheGrandGym3D.spec, 4);

export const TheGrandGymAnimations = {
  name: 'The Grand Gym Finalized Module',
  TheGrandGym3D,
  TheGrandGym2D,
  TheGrandGymPolygons,
  TheGrandGymPixelations,
} as const;

export function drawGrandGym(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  const { gridX, gridY } = state;
  const viewScale = 0.5;
  const dims = PlaceResolverGeneralEngine.getDimensions('TheGrandGym');
  const gymWidth = dims.width || GYM_WIDTH;
  const gymHeight = dims.height || GYM_HEIGHT;

  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  const offsetX = width / 2 - gridX * viewScale;
  const offsetY = height / 2 - gridY * viewScale;
  ctx.translate(offsetX, offsetY);

  // White Ceramic Tile Floor (canonical TILES) with Vibrant Orange Grid
  const whiteTile = TILES.find((t) => t.id === 'ceramic_tile_white') || TILES[0];
  drawFloorTiling(ctx, whiteTile, gymWidth * viewScale, gymHeight * viewScale, 0, 0, viewScale * 50);

  ctx.strokeStyle = '#ff8c00';
  ctx.lineWidth = 2;
  const step = 200 * viewScale;
  ctx.beginPath();
  for (let i = 0; i <= gymWidth * viewScale; i += step) {
    ctx.moveTo(i, 0);
    ctx.lineTo(i, gymHeight * viewScale);
  }
  for (let j = 0; j <= gymHeight * viewScale; j += step) {
    ctx.moveTo(0, j);
    ctx.lineTo(gymWidth * viewScale, j);
  }
  ctx.stroke();

  // White Perimeter Walls
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-10, -10, gymWidth * viewScale + 20, 10);
  ctx.fillRect(-10, gymHeight * viewScale, gymWidth * viewScale + 20, 10);
  ctx.fillRect(-10, 0, 10, gymHeight * viewScale);
  ctx.fillRect(gymWidth * viewScale, 0, 10, gymHeight * viewScale);

  // South Wall Spectator Benches (canonical Furniture)
  drawSpectatorBench2D(ctx, 10, 0, gymWidth * viewScale - 20, 20 * viewScale, '#1e3a5f');

  // North Outer Space Pixelated Archway marker
  ctx.fillStyle = '#020617';
  ctx.fillRect(TO_ARCADE_X_MIN * viewScale, gymHeight * viewScale - 12, (TO_ARCADE_X_MAX - TO_ARCADE_X_MIN) * viewScale, 12);

  // Shiny colorful circles on arena walls (deterministic PRNG)
  ctx.save();
  ctx.globalAlpha = 0.6;
  for (let i = 0; i < GYM_WALL_CIRCLES.length; i++) {
    const c = GYM_WALL_CIRCLES[i];
    const cx = c.u * gymWidth * viewScale;
    const cy = c.v * gymHeight * viewScale;
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1.5, 5 * (1 + Math.sin(time / 1000 + i))), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Padded Safety Wall Panels (canonical WALL_PANELS)
  const padded = WALL_PANELS.find((p) => p.id === 'padded_panel_gym');
  ctx.fillStyle = padded?.color || '#ffffff';
  ctx.fillRect(0, 0, 10, 100);
  ctx.fillRect(gymWidth * viewScale - 10, 0, 10, 100);

  ctx.restore();
}
