/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Back_Porch/index.tsx
 *
 * Finalized, Flattened Rasta-Manor Back Porch Module.
 * Consolidates 2-D/3-D/Polygon/Pixelation suites and procedural Back Porch rendering:
 * - White glazed ceramic tile floor (`ceramic_tile_white`)
 * - 11-degree angled overhang with 15 rooftop solar panels & 20 skylights
 * - 10 calibrated warm ceiling lamps, 200 columns with 20-ft center opening, 4-ft brass railings
 * - Outdoor benches, picnic & patio tables (System/Items/Objects/Furniture)
 * - 3 West vending machines (System/Items/Objects/Appliances)
 * - North Kitchen serving cutout window (System/Building_Blocks/Windows) & connecting door
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { TILES } from '@/src/System/Building_Blocks/BlocksConstants';
import { type LightingCondition } from '@/src/System/Building_Blocks/Tiles';
import { drawCeilingLedFixtures } from '@/src/System/Building_Blocks/Lighting';
import { drawFramedArchitecturalWindow } from '@/src/System/Building_Blocks/Windows';
import {
  drawBrassRailingSegment,
  drawSolarPanelArray,
} from '@/src/System/Building_Blocks/Walls_and_Barriers';
import { drawOutdoorBenchAndPicnicFurniture } from '@/src/System/Items/Objects/Furniture';
import { drawVendingMachineRow } from '@/src/System/Items/Objects/Appliances';
import { drawFloorTiling } from '@/src/System/Engine/Science/Graphical_Renderer/General';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const BACK_PORCH_CONFIG = {
  name: 'Back Porch',
  description: 'The scenic outdoor relaxation area.',
  dimensions: { width: 8000, height: 250, ceilingHeightFeet: 22 },
} as const;

export const BackPorch3D = createScientificManor3DModule({
  id: 'BackPorch',
  name: 'Back Porch 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 22,
  floorPattern: 'ceramic_white',
  floorPrimaryColor: '#ffffff',
  floorSecondaryColor: '#f1f5f9',
  wallColorDay: '#87ceeb',
  wallColorNight: '#12182b',
  trimColor: '#d4af37',
  isOutdoor: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#ffffff',
    ambientNight: '#1a2238',
    ceilingColorDay: '#f8fafc',
    ceilingColorNight: '#1e293b',
    lampCount: 10,
    lampColors: ['#fffbeb'],
    skylightCount: 20,
    solarPanelCount: 15,
  },
  features: [
    { wall: 'North', kind: 'door', label: 'Connecting Door & Serving Cutout Window', primaryColor: '#6b3e26', accentColor: '#d4af37' },
    { wall: 'South', kind: 'pillar_row', label: '200 White Overhang Columns & 4-ft Brass Railings', primaryColor: '#ffffff', accentColor: '#d4af37', count: 6 },
    { wall: 'East', kind: 'furniture', label: 'Wooden Benches, Side Tables & 3 Vending Machines', primaryColor: '#8b5a2b', accentColor: '#ef4444' },
    { wall: 'West', kind: 'furniture', label: 'Wooden Benches & Picnic Table', primaryColor: '#8b5a2b', accentColor: '#d4af37' },
  ],
});

export const BackPorch2D = createScientificManor2DModule(BackPorch3D.spec);
export const BackPorchPolygons = createScientificManorPolygonModule(BackPorch3D.spec);
export const BackPorchPixelations = createScientificManorPixelationModule(BackPorch3D.spec, 4);

export const BackPorchAnimations = {
  name: 'Back Porch Finalized Module',
  BackPorch3D,
  BackPorch2D,
  BackPorchPolygons,
  BackPorchPixelations,
} as const;

export function drawBackPorch(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  const horizon = height / 2;
  const lighting: LightingCondition =
    state.lightingMode === 'Night' ? 'Night' : state.lightingMode === 'Evening' ? 'Evening' : 'Day';
  const isNight = lighting === 'Night';
  const currentDims = PlaceResolverGeneralEngine.getDimensions(state.area);

  ctx.save();

  // Floor (White Ceramic Tiles from canonical Building Blocks)
  const whiteTile = TILES.find((t) => t.id === 'ceramic_tile_white') || TILES[0];
  const viewScale = width / Math.max(1, currentDims.width);
  const scrollX = -state.gridX * viewScale;
  const scrollY = -state.gridY * viewScale;

  drawFloorTiling(ctx, whiteTile, width, height - horizon, scrollX, scrollY, viewScale * 50);

  ctx.fillStyle = isNight ? 'rgba(200, 200, 200, 0.4)' : 'rgba(255, 255, 255, 0.2)';
  ctx.fillRect(0, horizon, width, height - horizon);

  // Overhang (White, 11-degree angle)
  const overhangHeight = horizon * 0.8;
  ctx.fillStyle = isNight ? '#dddddd' : '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, overhangHeight);
  ctx.lineTo(0, overhangHeight - width * Math.tan((11 * Math.PI) / 180));
  ctx.closePath();
  ctx.fill();

  // 15 Rooftop Solar Panels (canonical Building Blocks)
  drawSolarPanelArray(ctx, width, 5, 15, 30);

  // 20 Skylights (canonical architectural mullions)
  const numSkylights = 20;
  const skylightW = (width / numSkylights) * 0.6;
  const skylightH = 40;
  for (let i = 0; i < numSkylights; i++) {
    const sx = (i + 0.2) * (width / numSkylights);
    drawFramedArchitecturalWindow(ctx, sx, 40, skylightW, skylightH, lighting, 2);
  }

  // 10 Large Overhead Lamps (canonical Building Blocks Lighting)
  drawCeilingLedFixtures(ctx, width, overhangHeight * 1.9, lighting, time / 1000, 10, '#d4af37');

  // 200 Pillars supporting the overhang (20-ft central opening preserved)
  const centerX_px = width / 2;
  const openingW_px = 20 * viewScale;
  const numPillars = 200;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < numPillars; i++) {
    const px = (i / numPillars) * width;
    if (Math.abs(px - centerX_px) > openingW_px / 2) {
      ctx.fillRect(px - 1, 0, 2, height);
    }
  }

  // East/West boundary fences
  ctx.fillStyle = '#555555';
  ctx.fillRect(0, horizon, 10, height - horizon);
  ctx.fillRect(width - 10, horizon, 10, height - horizon);

  // Brass Railings (4-ft height with 20-ft centered opening)
  const railY = height - 40;
  drawBrassRailingSegment(ctx, 0, centerX_px - openingW_px / 2, railY, 18, 32, '#d4af37');
  drawBrassRailingSegment(ctx, centerX_px + openingW_px / 2, width, railY, 18, 32, '#d4af37');

  // Benches, Picnic Table, and Patio Tables (canonical Furniture)
  drawOutdoorBenchAndPicnicFurniture(ctx, centerX_px, openingW_px, width, height);

  // 3 Vending Machines (West side, canonical Appliances)
  drawVendingMachineRow(ctx, width * 0.05, horizon + 20, 3);

  // North Wall Serving Cutout Window (canonical Windows) & Connecting Door
  const windowW = 100;
  const windowH = 60;
  drawFramedArchitecturalWindow(ctx, width * 0.4, horizon - windowH - 10, windowW, windowH, lighting, 2);

  const doorW = 40;
  const doorH = 80;
  const doorX = width * 0.55;
  ctx.fillStyle = '#4b2e19';
  ctx.fillRect(doorX, horizon - doorH, doorW, doorH);
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 2;
  ctx.strokeRect(doorX, horizon - doorH, doorW, doorH);
  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.arc(doorX + doorW - 8, horizon - doorH / 2, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
