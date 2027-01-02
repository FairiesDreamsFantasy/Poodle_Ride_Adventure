/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/1st_Floor/West_Grand_Arcade/index.tsx
 *
 * Finalized, Flattened Rasta-Manor West Grand Arcade Module.
 * Consolidates West Grand Arcade 2-D, 3-D, Polygon, Pixelation, gold cross-braced
 * Art Deco pillars, and East Red-Emerald-and-Gold Sliding Door animations using
 * System/Building_Blocks/:
 * - Flooring: Polished White Marble with Gold Trim tile borders
 * - Walls & Pillars: Sea Green (#2E8B57) Art Deco walls, 1ft gold structural pillars (100ft spacing)
 * - East Portal: Red Emerald-and-Gold Pocket Sliding Door (`drawRedEmeraldPane`)
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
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

export const WestGrandArcade3D = createScientificManor3DModule({
  id: 'WestGrandArcade',
  name: 'West Grand Arcade 3-D',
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
    ceilingColorDay: '#1a1a1a',
    ceilingColorNight: '#0a1210',
    lampCount: 8,
    lampColors: ['#fff4b8', '#ffffff'],
    skylightCount: 0,
  },
  features: [
    { wall: 'North', kind: 'archway', label: 'Grand Indoor Playground Archway', primaryColor: '#22c55e' },
    { wall: 'South', kind: 'archway', label: 'The Grand Gym Space-Portal Archway', primaryColor: '#eab308' },
    { wall: 'East', kind: 'double_door', label: 'Red Emerald-and-Gold Sliding Door to Rugged Play Field', primaryColor: RED_EMERALD_DOOR_METRICS.colors.door, accentColor: '#d4af37' },
    { wall: 'West', kind: 'pillar_row', label: 'Gold Cross-Braced Art Deco Pillars (100ft Spacing)', primaryColor: '#d4af37', count: 6 },
  ],
});

export const WestGrandArcade2D = createScientificManor2DModule(WestGrandArcade3D.spec);
export const WestGrandArcadePolygons = createScientificManorPolygonModule(WestGrandArcade3D.spec);
export const WestGrandArcadePixelations = createScientificManorPixelationModule(WestGrandArcade3D.spec, 4);

export const WestGrandArcadeAnimations = {
  name: 'West Grand Arcade Finalized Module',
  WestGrandArcade3D,
  WestGrandArcade2D,
  WestGrandArcadePolygons,
  WestGrandArcadePixelations,
} as const;

export function drawWestGrandArcade(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  _time: number
): void {
  const horizon = height / 2;
  const currentDims = PlaceResolverGeneralEngine.getDimensions('WestGrandArcade');
  const roomW = currentDims.width || 2000;
  const isNight = state.lightingMode === 'Night';

  ctx.save();

  // Floor: Polished White Marble with Gold Trim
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

  // Walls: Sea Green Art Deco style + dark Art Deco coffered ceiling
  ctx.fillStyle = isNight ? '#113b24' : '#2E8B57';
  ctx.fillRect(0, 0, width, horizon);
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, width, horizon * 0.2);

  // Structural Pillars (12 inches thick, spaced 100ft apart with X cross-bracing)
  const pillarWidth = (1 / roomW) * width;
  const pillarSpacing = (100 / roomW) * width;
  for (let x = 0; x < width; x += pillarSpacing) {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(x, 0, pillarWidth, height);

    if (state.pixelRatio >= 0.5) {
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + pillarSpacing, horizon);
      ctx.moveTo(x + pillarSpacing, 0);
      ctx.lineTo(x, horizon);
      ctx.stroke();
    }
  }

  if (state.direction === 'East') {
    const dist = Math.abs(state.gridX - 2000);
    const scale = 400 / (dist + 50);
    const doorW = 200 * scale;
    const doorH = 300 * scale;
    const doorX = width / 2 - doorW / 2;
    const doorY = horizon - doorH;
    const progress = state.ruggedWestArcadeDoorProgress || 0;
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
  } else if (state.direction === 'West') {
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.1, horizon);
    ctx.quadraticCurveTo(width * 0.5, 0, width * 0.9, horizon);
    ctx.stroke();
  }

  ctx.restore();
}
