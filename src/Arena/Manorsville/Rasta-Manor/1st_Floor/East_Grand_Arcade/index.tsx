/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/1st_Floor/East_Grand_Arcade/index.tsx
 *
 * Finalized, Flattened Rasta-Manor East Grand Arcade Module.
 * Consolidates East Grand Arcade 2-D, 3-D, Polygon, Pixelation, and directional
 * Red-Emerald-and-Gold Sliding Door animations using System/Building_Blocks/:
 * - Flooring: Polished White Marble with Gold Trim tile borders
 * - Walls: Sea Green (#2E8B57) Art Deco surfaces
 * - West Portal: Red Emerald-and-Gold Pocket Sliding Door (`drawRedEmeraldPane`)
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import {
  RED_EMERALD_DOOR_METRICS,
  drawRedEmeraldPane,
} from '@/src/System/Building_Blocks/Doors/Sliding_Doors/Crafted/Red_Emerald-and-Gold_Decorated_Sliding_Door';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const EastGrandArcade3D = createScientificManor3DModule({
  id: 'EastGrandArcade',
  name: 'East Grand Arcade 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 26,
  floorPattern: 'marble_veined',
  floorPrimaryColor: '#ffffff',
  floorSecondaryColor: '#d4af37',
  wallColorDay: '#2E8B57',
  wallColorNight: '#113b24',
  trimColor: '#d4af37',
  lighting: {
    ambientDay: '#eefcf3',
    ambientNight: '#0f291b',
    ceilingColorDay: '#1e6b43',
    ceilingColorNight: '#0a1f14',
    lampCount: 8,
    lampColors: ['#fff4b8', '#ffffff'],
    skylightCount: 0,
  },
  features: [
    { wall: 'West', kind: 'double_door', label: 'Red Emerald-and-Gold Sliding Door to Rugged Play Field', primaryColor: RED_EMERALD_DOOR_METRICS.colors.door, accentColor: '#d4af37' },
    { wall: 'East', kind: 'archway', label: 'Grand Art Deco Gold Vaulted Perspective', primaryColor: '#d4af37', accentColor: '#2E8B57' },
  ],
});

export const EastGrandArcade2D = createScientificManor2DModule(EastGrandArcade3D.spec);
export const EastGrandArcadePolygons = createScientificManorPolygonModule(EastGrandArcade3D.spec);
export const EastGrandArcadePixelations = createScientificManorPixelationModule(EastGrandArcade3D.spec, 4);

export const EastGrandArcadeAnimations = {
  name: 'East Grand Arcade Finalized Module',
  EastGrandArcade3D,
  EastGrandArcade2D,
  EastGrandArcadePolygons,
  EastGrandArcadePixelations,
} as const;

export function drawEastGrandArcade(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  _time: number
): void {
  const horizon = height / 2;
  const isNight = state.lightingMode === 'Night';

  ctx.save();

  // Floor: Polished White Marble with Gold Trim Lines
  ctx.fillStyle = isNight ? '#cad2d9' : '#ffffff';
  ctx.fillRect(0, horizon, width, height - horizon);

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 1;
  const tileSize = 100;
  ctx.beginPath();
  for (let x = 0; x < width; x += tileSize) {
    ctx.moveTo(x, horizon);
    ctx.lineTo(x, height);
  }
  for (let y = horizon; y < height; y += tileSize) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // Sea Green Art Deco Walls
  ctx.fillStyle = isNight ? '#113b24' : '#2E8B57';
  ctx.fillRect(0, 0, width, horizon);

  if (state.direction === 'East') {
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.1, horizon);
    ctx.quadraticCurveTo(width * 0.5, 0, width * 0.9, horizon);
    ctx.stroke();
  } else if (state.direction === 'West') {
    const dist = state.gridX;
    const scale = 400 / (dist + 50);
    const doorW = 200 * scale;
    const doorH = 300 * scale;
    const doorX = width / 2 - doorW / 2;
    const doorY = horizon - doorH;
    const progress = state.ruggedEastArcadeDoorProgress || 0;
    const paneW = doorW / 2;

    ctx.fillStyle = '#000000';
    ctx.fillRect(doorX - paneW, doorY, paneW, doorH);
    ctx.fillRect(doorX + doorW, doorY, paneW, doorH);

    ctx.save();
    ctx.beginPath();
    ctx.rect(doorX - paneW, doorY, doorW + doorW, doorH);
    ctx.clip();

    drawRedEmeraldPane(ctx, doorX - paneW * progress, doorY, paneW, doorH, scale);
    drawRedEmeraldPane(ctx, doorX + paneW + paneW * progress, doorY, paneW, doorH, scale);
    ctx.restore();

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 10 * scale;
    ctx.strokeRect(doorX, doorY, doorW, doorH);
  }

  ctx.restore();
}
