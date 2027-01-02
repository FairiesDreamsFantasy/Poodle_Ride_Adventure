/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Sky_Foyer/index.tsx
 *
 * Finalized, Flattened Rasta-Manor Mezzanine Sky Foyer Module.
 * Consolidates Sky Foyer dimensions, descriptions, 2-D orthographic rendering,
 * 3-D perspective mezzanine blending, Polygons, and Pixelations into a single file.
 *
 * Relies on canonical System/Building_Blocks/:
 * - Walls_and_Barriers/Barriers: 7-foot brass-railed Perimeter Glass Barriers + collision
 * - Tiles: Elevated pink-and-white ceramic tile colors (no hardcoded hex drift)
 * - Lighting: Calibrated Day/Evening/Night mezzanine luminance blend
 * - Skylights: Shared 45-foot overhead skylight ceiling continuity with Floor Foyer
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import {
  BuildingBlockTileAI,
  LightingCondition,
  draw2DCheckeredTileFloor,
} from '@/src/System/Building_Blocks/Tiles';
import { BuildingBlockLightingAI } from '@/src/System/Building_Blocks/Lighting';
import {
  GLASS_BARRIER,
  isCollidingWithGlassBarrier,
  drawGlassBarrier,
  drawPerimeterGlassBarriers,
} from '@/src/System/Building_Blocks/Walls_and_Barriers';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export { GLASS_BARRIER, isCollidingWithGlassBarrier, drawGlassBarrier };

// ============================================================================
// 1. Canonical Sky Foyer Dimensions, Colors & Descriptions (from System/Registry/)
// ============================================================================

export {
  SKY_FOYER_DIMENSIONS,
  SKY_FOYER_DESCRIPTION,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Sky_Foyer/Description';
import {
  SKY_FOYER_DIMENSIONS,
  SKY_FOYER_DESCRIPTION,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Sky_Foyer/Description';

export const SKY_FOYER_COLORS = {
  walkway: BuildingBlockTileAI.resolveTileColor('ceramic_tile_pink', 'Day', true),
  walkwayEvening: BuildingBlockTileAI.resolveTileColor('ceramic_tile_pink', 'Evening', true),
  walkwayNight: BuildingBlockTileAI.resolveTileColor('ceramic_tile_pink', 'Night', true),
  ramp: '#334155',
  railing: '#d4af37',
  glass: 'rgba(173, 216, 230, 0.24)',
};

export const SkyFoyer = {
  ...SKY_FOYER_DESCRIPTION,
};

// ============================================================================
// 2. Scientific 3-D, 2-D, Polygon & Pixelation Architectural Suites
// ============================================================================

const skyPinkDay = BuildingBlockTileAI.resolveTileColor('ceramic_tile_pink', 'Day', true);
const skyWhiteDay = BuildingBlockTileAI.resolveTileColor('ceramic_tile_white', 'Day', true);

export const SkyFoyer3D = createScientificManor3DModule({
  id: 'SkyFoyer',
  name: 'Sky Foyer 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 20,
  floorPattern: 'checkered_pink_white',
  floorPrimaryColor: skyPinkDay,
  floorSecondaryColor: skyWhiteDay,
  wallColorDay: '#f8f4ec',
  wallColorNight: '#1a1e2e',
  trimColor: '#d4af37',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#fffdf7',
    ambientNight: '#171b29',
    ceilingColorDay: '#f8f9fa',
    ceilingColorNight: '#192030',
    lampCount: 8,
    lampColors: ['#fff4b8', '#ffffff'],
    skylightCount: 75,
  },
  features: [
    {
      wall: 'North',
      kind: 'artwork',
      label: 'Relocated Lions Picture & Rabbit Carvings',
      primaryColor: '#eab308',
      accentColor: '#d4af37',
    },
    {
      wall: 'East',
      kind: 'artwork',
      label: 'Grand Woven Tapestry of Ghana & New Kinxton City',
      primaryColor: '#15803d',
      accentColor: '#eab308',
    },
    {
      wall: 'West',
      kind: 'archway',
      label: 'Archway to Grand Playground Perimeter & 19.5ft Sky Ramp',
      primaryColor: '#2563eb',
      accentColor: '#d4af37',
    },
    {
      wall: 'South',
      kind: 'balcony_overlook',
      label: '7ft Brass-Railed Glass Barrier Overlooking Floor Foyer 25ft Below',
      primaryColor: '#d4af37',
    },
  ],
});

const baseSkyFoyer2D = createScientificManor2DModule(SkyFoyer3D.spec);

/**
 * Precision 2-D Orthographic Blueprint renderer for the Sky Foyer Mezzanine.
 * Displays the Floor Foyer checkered tiles visible through the central atrium void,
 * surrounded by the elevated perimeter walkway, canonical brass-railed glass barriers,
 * and the West 19.5-foot Sky Ramp landing.
 */
export function drawSkyFoyer2D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  viewScale: number,
  _time: number = 0,
  state?: GameState
): void {
  const lighting: LightingCondition =
    state?.lightingMode === 'Night' ? 'Night' : state?.lightingMode === 'Evening' ? 'Evening' : 'Day';
  const walkwayWidth = Math.max(24, Math.min(width * 0.2, SKY_FOYER_DIMENSIONS.walkwayWidth * viewScale));
  const rampWidth = Math.max(12, SKY_FOYER_DIMENSIONS.rampWidth * viewScale);
  const lightProfile = BuildingBlockLightingAI.resolveRoomLightProfile(lighting, { isElevatedMezzanine: true });

  ctx.save();
  // 1. Central Floor Foyer atrium seen 25ft below through the Sky Foyer overlook
  draw2DCheckeredTileFloor(
    ctx,
    walkwayWidth,
    walkwayWidth,
    Math.max(16, width - walkwayWidth * 2),
    Math.max(16, height - walkwayWidth * 2),
    'ceramic_tile_pink',
    'ceramic_tile_white',
    lighting,
    false
  );
  // Subtle vertical depth tint for the 25-foot drop below
  ctx.fillStyle = lighting === 'Night' ? 'rgba(6, 10, 22, 0.42)' : 'rgba(15, 23, 42, 0.16)';
  ctx.fillRect(walkwayWidth, walkwayWidth, Math.max(16, width - walkwayWidth * 2), Math.max(16, height - walkwayWidth * 2));

  // 2. Elevated Perimeter Walkway (calibrated tile color)
  const walkwayColor = BuildingBlockTileAI.resolveTileColor('ceramic_tile_pink', lighting, true);
  ctx.fillStyle = walkwayColor;
  ctx.globalAlpha = lightProfile.mezzanineBlendAlpha;
  ctx.fillRect(0, 0, width, walkwayWidth); // North
  ctx.fillRect(0, height - walkwayWidth, width, walkwayWidth); // South
  ctx.fillRect(0, walkwayWidth, walkwayWidth, Math.max(0, height - walkwayWidth * 2)); // West
  ctx.fillRect(width - walkwayWidth, walkwayWidth, walkwayWidth, Math.max(0, height - walkwayWidth * 2)); // East
  ctx.globalAlpha = 1;

  // 3. West 19.5-foot Sky Ramp Tarcist Landing Strip
  ctx.fillStyle = SKY_FOYER_COLORS.ramp;
  const rampHeight = Math.max(24, (height - walkwayWidth * 2) * 0.34);
  ctx.fillRect(4, walkwayWidth, Math.min(walkwayWidth - 8, rampWidth), rampHeight);

  // 4. Canonical Brass-Railed Perimeter Glass Barrier around the atrium overlook
  drawGlassBarrier(ctx, width, height, walkwayWidth);

  // 5. Optional live rider marker when state is supplied
  if (state) {
    const dims = PlaceResolverGeneralEngine.getDimensions('Foyer');
    const px = Math.max(8, Math.min(width - 8, (state.gridX / Math.max(1, dims.width)) * width));
    const py = Math.max(8, Math.min(height - 8, (1 - state.gridY / Math.max(1, dims.height)) * height));
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(((state.rotation || 0) * Math.PI) / 180);
    ctx.fillStyle = '#ff69b4';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-6, 6);
    ctx.lineTo(6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export const SkyFoyer2D = {
  ...baseSkyFoyer2D,
  name: 'Sky Foyer 2-D',
  render: (ctx: CanvasRenderingContext2D, width: number, height: number, state: GameState, time: number = 0) => {
    drawSkyFoyer2D(ctx, width, height, Math.min(width, height) / 600, time, state);
  },
};

export const SkyFoyerPolygons = createScientificManorPolygonModule(SkyFoyer3D.spec);
export const SkyFoyerPixelations = createScientificManorPixelationModule(SkyFoyer3D.spec, 4);

// ============================================================================
// 3. Perspective Mezzanine Renderer Blended Over Floor Foyer
// ============================================================================

export function drawSkyFoyerMezzanine(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  _state: GameState,
  _time: number,
  _horizon: number,
  isNight: boolean,
  isEvening: boolean
): void {
  const lighting: LightingCondition = isNight ? 'Night' : isEvening ? 'Evening' : 'Day';
  const lightProfile = BuildingBlockLightingAI.resolveRoomLightProfile(lighting, { isElevatedMezzanine: true });
  const walkwayColor = BuildingBlockTileAI.resolveTileColor('ceramic_tile_pink', lighting, true);
  const walkwayWidth = width * 0.15;

  ctx.save();
  // Translucent elevated perimeter walkway blending cleanly with the Floor Foyer 25ft below
  ctx.fillStyle = walkwayColor;
  ctx.globalAlpha = lightProfile.mezzanineBlendAlpha;
  ctx.fillRect(0, 0, width, walkwayWidth);
  ctx.fillRect(0, height - walkwayWidth, width, walkwayWidth);
  ctx.fillRect(0, walkwayWidth, walkwayWidth, Math.max(0, height - walkwayWidth * 2));
  ctx.fillRect(width - walkwayWidth, walkwayWidth, walkwayWidth, Math.max(0, height - walkwayWidth * 2));
  ctx.globalAlpha = 1;

  // Canonical 7-foot Brass-Railed Perimeter Glass Barriers + West Archway Opening (Y=1320..1340)
  drawPerimeterGlassBarriers(ctx, width, height, walkwayWidth, lighting, 70);
  ctx.restore();
}
