/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/1st_Floor/Grand_Dining_Room/index.tsx
 *
 * Finalized, Flattened Rasta-Manor Grand Dining Room Module.
 * Aligns 2-D, 3-D, Polygon, and Pixelation specs strictly to its forest-themed
 * dining hall craftsmanship:
 * - Flooring: Black-and-white checkered ceramic tiles (`checkered_tile`)
 * - Walls & Canopy: Deep forest green wall gradient with deterministic tree silhouettes
 * - Pillars: 5ft thick brown tree-trunk triangular pillars spaced every 40ft
 * - Furniture: Navigable dining tables & chairs (`drawDiningTable2D` from System/Items/Objects/Furniture)
 * - Lighting & Portal: Warm canopy fixtures & West Wall 40-step Tarsis Sky Ramp (`drawDiningRampEffect`)
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { drawDiningTable2D } from '@/src/System/Items/Objects/Furniture';
import { drawDiningRampEffect } from '@/src/System/Engine/Science/Graphical_Renderer/Tarsis_Effects/TarsisEffectsList';
import {
  createSeededPRNG,
  drawSoftGlowCircle,
  getCachedLocalLinearGradient,
} from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

const DINING_TREE_PRNG = createSeededPRNG(0x4d494e47);
const DINING_TREE_SILHOUETTES = Array.from({ length: 15 }, () => ({
  tWidth: 40 + DINING_TREE_PRNG() * 60,
  tHeight: 100 + DINING_TREE_PRNG() * 150,
}));

export const GrandDiningRoom3D = createScientificManor3DModule({
  id: 'GrandDiningRoom',
  name: 'Grand Dining Room 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 32,
  floorPattern: 'checkered_black_red',
  floorPrimaryColor: '#000000',
  floorSecondaryColor: '#ffffff',
  wallColorDay: '#228B22',
  wallColorNight: '#0c2a12',
  trimColor: '#5D4037',
  lighting: {
    ambientDay: '#f3fff3',
    ambientNight: '#112214',
    ceilingColorDay: '#1b5e20',
    ceilingColorNight: '#081c0c',
    lampCount: 7,
    lampColors: ['#ffffcc'],
    skylightCount: 8,
  },
  features: [
    { wall: 'Center', kind: 'furniture', label: 'Oak Dining Tables & Chairs for Poodle Navigation', primaryColor: '#8D6E63', accentColor: '#5D4037' },
    { wall: 'East', kind: 'pillar_row', label: '5ft Triangular Forest Tree-Trunk Pillars (40ft Spacing)', primaryColor: '#5D4037', accentColor: '#228B22', count: 6 },
    { wall: 'West', kind: 'stairs', label: '40-Step Tarsis Sky Ramp to Dining Room Mezzanine', primaryColor: '#d4af37', accentColor: '#228B22' },
    { wall: 'South', kind: 'balcony_overlook', label: 'Open Atrium Under Dining Room Mezzanine Canopy', primaryColor: '#d4af37', accentColor: '#004400' },
  ],
});

export const GrandDiningRoom2D = createScientificManor2DModule(GrandDiningRoom3D.spec);
export const GrandDiningRoomPolygons = createScientificManorPolygonModule(GrandDiningRoom3D.spec);
export const GrandDiningRoomPixelations = createScientificManorPixelationModule(GrandDiningRoom3D.spec, 4);

export const GrandDiningRoomAnimations = {
  name: 'Grand Dining Room Finalized Module',
  GrandDiningRoom3D,
  GrandDiningRoom2D,
  GrandDiningRoomPolygons,
  GrandDiningRoomPixelations,
} as const;

export function drawGrandDiningRoom(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  _time: number
): void {
  const horizon = height / 2;
  const currentDims = PlaceResolverGeneralEngine.getDimensions('GrandDiningRoom');
  const roomW = currentDims.width || 2000;
  const isSky = state.level === 'Sky';
  const isNight = state.lightingMode === 'Night';

  // Vertical shift illusion for the 40-step Tarsis ramp transition
  let illusionOffset = 0;
  if (state.doorwayStep > 0 && state.area === 'GrandDiningRoom') {
    const progress = state.doorwayStep / 40;
    illusionOffset = state.isDescending ? (progress - 1) * 200 : progress * 200;
  }

  ctx.save();
  ctx.translate(0, illusionOffset);

  // 1. Floor: Black-and-white checkered ceramic tiles
  const tileSize = 60;
  for (let x = 0; x < width; x += tileSize) {
    for (let y = horizon; y < height; y += tileSize) {
      ctx.fillStyle = (Math.floor(x / tileSize) + Math.floor(y / tileSize)) % 2 === 0 ? '#000000' : '#ffffff';
      ctx.fillRect(x, y, tileSize, tileSize);
    }
  }

  // 2. Walls: Forest Theme linear gradient + deterministic tree silhouettes
  ctx.fillStyle = getCachedLocalLinearGradient(
    ctx,
    `dining_forest|${Math.round(horizon)}|${isNight ? 'N' : 'D'}`,
    0,
    0,
    0,
    horizon,
    isNight
      ? [
          [0, '#041f04'],
          [1, '#0f3d16'],
        ]
      : [
          [0, '#004400'],
          [1, '#228B22'],
        ]
  );
  ctx.fillRect(0, 0, width, horizon);

  ctx.fillStyle = 'rgba(0, 20, 0, 0.5)';
  ctx.beginPath();
  for (let i = 0; i < DINING_TREE_SILHOUETTES.length; i++) {
    const tx = (i * width) / DINING_TREE_SILHOUETTES.length;
    const { tWidth, tHeight } = DINING_TREE_SILHOUETTES[i];
    ctx.moveTo(tx, horizon);
    ctx.lineTo(tx + tWidth / 2, horizon - tHeight);
    ctx.lineTo(tx + tWidth, horizon);
  }
  ctx.fill();

  // 3. Pillars: 5ft thick, 40ft apart, triangular brown tree-trunk design
  const pillarWidth = (5 / roomW) * width;
  const pillarSpacing = (40 / roomW) * width;
  ctx.fillStyle = '#5D4037';
  ctx.beginPath();
  for (let x = 0; x < width; x += pillarSpacing) {
    ctx.moveTo(x, height);
    ctx.lineTo(x + pillarWidth / 2, 0);
    ctx.lineTo(x + pillarWidth, height);
  }
  ctx.fill();

  ctx.strokeStyle = '#3E2723';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x < width; x += pillarSpacing) {
    for (let y = 0; y < height; y += 40) {
      ctx.moveTo(x + 5, y);
      ctx.lineTo(x + pillarWidth - 5, y + 20);
    }
  }
  ctx.stroke();

  // 4. Dining Tables & Chairs (canonical Furniture)
  const tableW = Math.max(24, (10 / roomW) * width * 2);
  const tableH = Math.max(12, tableW * 0.5);
  for (let x = 200; x < width - 200; x += 300) {
    for (let y = horizon + 100; y < height - 100; y += 300) {
      drawDiningTable2D(ctx, x, y, tableW, tableH, 4);
    }
  }

  // 5. Overhead Canopy Warm Illumination
  for (let x = 150; x < width; x += 300) {
    drawSoftGlowCircle(ctx, x, 50, 15, 36, '#ffffcc', 'rgba(255, 255, 200, 0.48)');
  }

  // 6. West Wall Tarsis Sky Ramp
  drawDiningRampEffect(ctx, width, height, horizon, state, isSky);

  ctx.restore();
}
