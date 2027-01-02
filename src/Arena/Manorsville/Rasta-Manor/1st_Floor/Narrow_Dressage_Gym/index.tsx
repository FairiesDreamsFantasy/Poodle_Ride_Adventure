/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/1st_Floor/Narrow_Dressage_Gym/index.tsx
 *
 * Finalized, Flattened Rasta-Manor Narrow Dressage Gym Module.
 * Integrates 1st-Floor dressage training arena + Sky-level spectator walkway
 * symmetry powered by System/Building_Blocks/ and System/Items/Objects/:
 * - Flooring: Polished hardwood planks with shatter-resistant glass overlay & gallop lines
 * - Barriers: 10ft climb-resistant barred safety fence (`drawBarredSafetyFence`)
 * - Furniture: Ergonomic blue spectator benches (`drawSpectatorBench2D`)
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { TILES, BRICKS, METAL_BARS, GLASS_BLOCKS } from '@/src/System/Building_Blocks/BlocksConstants';
import { drawBarredSafetyFence } from '@/src/System/Building_Blocks/Walls_and_Barriers';
import { drawSpectatorBench2D } from '@/src/System/Items/Objects/Furniture';
import { drawFloorTiling } from '@/src/System/Engine/Science/Graphical_Renderer/General';
import { getCachedLocalRadialGradient } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';
import {
  DRESSAGE_WIDTH,
  DRESSAGE_HEIGHT,
  TO_GYM_X,
  TO_GYM_Y_MIN,
  TO_GYM_Y_MAX,
  TO_WEST_X,
  TO_WEST_Y_MIN,
  TO_WEST_Y_MAX,
  DRESSAGE_DESCRIPTIONS,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/1st_Floor/Narrow_Dressage_Gym';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export {
  DRESSAGE_WIDTH,
  DRESSAGE_HEIGHT,
  TO_GYM_X,
  TO_GYM_Y_MIN,
  TO_GYM_Y_MAX,
  TO_WEST_X,
  TO_WEST_Y_MIN,
  TO_WEST_Y_MAX,
  DRESSAGE_DESCRIPTIONS,
};

export const NarrowDressageGym3D = createScientificManor3DModule({
  id: 'NarrowDressageGym',
  name: 'Narrow Dressage Gym 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 28,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#b5834d',
  floorSecondaryColor: '#94683a',
  wallColorDay: '#b35d4d',
  wallColorNight: '#2c1e1b',
  trimColor: '#d4af37',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#ffffff',
    ambientNight: '#18202c',
    ceilingColorDay: '#e5e7eb',
    ceilingColorNight: '#111827',
    lampCount: 6,
    lampColors: ['#ffffff', '#ffe6b8'],
    skylightCount: 16,
  },
  features: [
    { wall: 'East', kind: 'archway', label: 'Thematic Equestrian Archway to The Grand Gym', primaryColor: '#d4af37' },
    { wall: 'West', kind: 'door', label: 'Side Door to Brick West Manor Path & Clerestory Windows', primaryColor: '#7c2d12', accentColor: '#d4af37' },
    { wall: 'North', kind: 'window_row', label: 'West Communal Space Overlook & Overhead Spectator Walkway', primaryColor: '#bae6fd', accentColor: '#d4af37', count: 5 },
    { wall: 'South', kind: 'balcony_overlook', label: '25ft Upper Spectator Walkway & Barred Safety Fence', primaryColor: '#c0c0c0', accentColor: '#d4af37' },
  ],
});

export const NarrowDressageGym2D = createScientificManor2DModule(NarrowDressageGym3D.spec);
export const NarrowDressageGymPolygons = createScientificManorPolygonModule(NarrowDressageGym3D.spec);
export const NarrowDressageGymPixelations = createScientificManorPixelationModule(NarrowDressageGym3D.spec, 4);

export const NarrowDressageGymAnimations = {
  name: 'Narrow Dressage Gym Finalized Module',
  NarrowDressageGym3D,
  NarrowDressageGym2D,
  NarrowDressageGymPolygons,
  NarrowDressageGymPixelations,
} as const;

export function drawDressageGym(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  _time: number
): void {
  const { gridX, gridY, level } = state;
  const dims = PlaceResolverGeneralEngine.getDimensions('NarrowDressageGym');
  const roomW = dims.width || DRESSAGE_WIDTH;
  const roomH = dims.height || DRESSAGE_HEIGHT;

  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, width, height);

  const viewScale = 0.5;
  const hardwood = TILES.find((t) => t.id === 'hardwood_plank') || TILES[0];

  ctx.save();
  const offsetX = width / 2 - gridX * viewScale;
  const offsetY = height / 2 - gridY * viewScale;
  ctx.translate(offsetX, offsetY);

  // Main Arena Floor (Hardwood over shatter-resistant glass overlay)
  drawFloorTiling(ctx, hardwood, roomW * viewScale, roomH * viewScale, 0, 0, viewScale * 10);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fillRect(0, 0, roomW * viewScale, roomH * viewScale);

  // Precise Gallop Lines
  ctx.strokeStyle = '#ffffff';
  ctx.setLineDash([20, 10]);
  ctx.lineWidth = 2;
  for (let x = 100; x < roomW; x += 200) {
    ctx.beginPath();
    ctx.moveTo(x * viewScale, 0);
    ctx.lineTo(x * viewScale, roomH * viewScale);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Glazed Brick Perimeter Walls
  const brick = BRICKS[0];
  ctx.fillStyle = brick.color || '#b35d4d';
  ctx.fillRect(0, -10, roomW * viewScale, 10);
  ctx.fillRect(0, roomH * viewScale, roomW * viewScale, 10);
  ctx.fillRect(-10, 0, 10, roomH * viewScale);
  ctx.fillRect(roomW * viewScale, 0, 10, roomH * viewScale);

  // West Wall Grand Windows (starting at 10ft) & North Overlook Window to West Communal Space
  ctx.fillStyle = 'rgba(135, 206, 235, 0.45)';
  for (let y = 100 * viewScale; y < roomH * viewScale; y += 100 * viewScale) {
    ctx.fillRect(-2, y, 4, 30 * viewScale);
  }
  ctx.fillStyle = 'rgba(135, 206, 235, 0.65)';
  ctx.fillRect(200 * viewScale, roomH * viewScale - 2, 80 * viewScale, 4);

  // Sky Level Upper Spectator Perimeter Walkway (blended seamlessly with Spectator Area)
  if (level === 'Sky') {
    const glassSquare = GLASS_BLOCKS.find((g) => g.id === 'glass_square_2x2');
    const brassBar = METAL_BARS.find((m) => m.id === 'brass_bar_10ft');
    const walkwayWidth = 20 * viewScale;

    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = glassSquare?.color || 'rgba(173, 216, 230, 0.3)';
    ctx.fillRect(0, 0, roomW * viewScale, walkwayWidth);
    ctx.fillRect(0, (roomH - 20) * viewScale, roomW * viewScale, walkwayWidth);
    ctx.fillRect(0, 0, walkwayWidth, roomH * viewScale);
    ctx.fillRect((roomW - 20) * viewScale, 0, walkwayWidth, roomH * viewScale);
    ctx.restore();

    // Archway & Cowboy/Pony TV Monitor to Southwest Mezzanine
    const archX = 494 * viewScale;
    const archW = 12 * viewScale;
    const archY = 0;

    ctx.fillStyle = '#FFD700';
    ctx.font = `bold ${12 * viewScale}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('SOUTHWEST MEZZANINE', archX + archW / 2, archY + 25 * viewScale);

    const tvX = archX - 5 * viewScale;
    const tvY = archY - 10 * viewScale;
    const tvW = archW + 10 * viewScale;
    const tvH = 20 * viewScale;
    ctx.fillStyle = '#333333';
    ctx.fillRect(tvX, tvY, tvW, tvH);
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(tvX + 2, tvY + 2, tvW - 4, (tvH - 4) / 2);
    ctx.fillStyle = '#228B22';
    ctx.fillRect(tvX + 2, tvY + 2 + (tvH - 4) / 2, tvW - 4, (tvH - 4) / 2);
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(tvX + 5 * viewScale, tvY + 12 * viewScale, 4 * viewScale, 3 * viewScale);
    ctx.fillStyle = '#CD853F';
    ctx.fillRect(tvX + 15 * viewScale, tvY + 14 * viewScale, 4 * viewScale, 3 * viewScale);

    // 10ft Climb-Resistant Barred Fence (canonical Walls_and_Barriers)
    drawBarredSafetyFence(
      ctx,
      walkwayWidth,
      walkwayWidth,
      roomW * viewScale - walkwayWidth * 2,
      roomH * viewScale - walkwayWidth * 2,
      brassBar?.color || '#ffd700'
    );

    // Ergonomic Blue Spectator Benches (canonical Furniture)
    const benchW = 10 * viewScale;
    drawSpectatorBench2D(ctx, 0, 0, 494 * viewScale, benchW, '#000080');
    drawSpectatorBench2D(ctx, 506 * viewScale, 0, (roomW - 506) * viewScale, benchW, '#000080');
    drawSpectatorBench2D(ctx, 0, (roomH - 10) * viewScale, 494 * viewScale, benchW, '#000080');
    drawSpectatorBench2D(ctx, 506 * viewScale, (roomH - 10) * viewScale, (roomW - 506) * viewScale, benchW, '#000080');
    drawSpectatorBench2D(ctx, 0, 0, benchW, roomH * viewScale, '#000080');
    drawSpectatorBench2D(ctx, (roomW - 10) * viewScale, 0, benchW, roomH * viewScale, '#000080');
  }

  ctx.restore();

  const glowR = Math.max(10, Math.round(width / 2));
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.fillStyle = getCachedLocalRadialGradient(
    ctx,
    `dressage_glow|${glowR}`,
    0,
    0,
    0,
    0,
    0,
    glowR,
    [
      [0, 'rgba(255, 230, 200, 0.05)'],
      [1, 'rgba(0, 0, 0, 0)'],
    ]
  );
  ctx.fillRect(-width / 2, -height / 2, width, height);
  ctx.restore();
}
