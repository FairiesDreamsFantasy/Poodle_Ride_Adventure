/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/1st_Floor/Floor_Foyer/index.tsx
 *
 * Finalized, Flattened Rasta-Manor 1st-Floor Floor Foyer Module.
 * Consolidates Floor Foyer spatial constants, 2-D orthographic blueprint rendering,
 * 3-D/Simulated-3-D perspective rendering, Polygons, and Pixelations into a single
 * canonical module powered by System/Building_Blocks/ (Tiles, Skylights, Lighting,
 * Windows, Doors, Walls_and_Barriers).
 *
 * Architectural Integrity Preserved:
 * - 2000x2000 ft pink-and-white checkered ceramic tile floor over stone (NO rug).
 * - 45-foot solid white ceiling with 75 skylights.
 * - Strictly 19.5-foot wide Sky Ramp & Cellar Ramp Tarcist zones (680 ft long).
 * - North Wall: 5 doors + framed transom windows with 20-ft center Blue Rainbow Sliding Doors.
 * - South Wall: Ultra-smooth Sea Green wall (#2E8B57) with wide green-and-gold striped archway.
 * - West Wall: 7-stripe rainbow wall, Southwest LEDs, Rhino Ramp Barrier, triangular wall,
 *   and 20x20 ft square mirror on the blue/black triangular Cellar Ramp exterior wall.
 * - East Wall: Smooth manor plaster with grand East Wing doorway (and Grand Tapestry on Sky level).
 * - Calibrated Floor Foyer <-> Sky Foyer mezzanine architectural blending.
 * - 100% identical procedural artwork across SD, HD (default), and UHD.
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { renderRainbowSlidingDoors } from '@/src/System/Building_Blocks/Doors/Crafted/Rainbow_Sliding_Doors';
import { drawTarcistRamp } from '@/src/System/Engine/Science/Graphical_Renderer/Tarsis_Effects/TarsisEffectsList';
import { drawSkyFoyerMezzanine } from '@/src/Arena/Manorsville/Rasta-Manor/Mezzanine_For_1st_Floor/Sky_Foyer';
import {
  BuildingBlockTileAI,
  LightingCondition,
  drawPerspectiveCheckeredTileFloor,
  draw2DCheckeredTileFloor,
} from '@/src/System/Building_Blocks/Tiles';
import {
  drawPerspectiveSkylightCeiling,
  draw2DSkylightGuides,
} from '@/src/System/Building_Blocks/Skylights';
import {
  drawAmbientRoomGlow,
  drawPerspectiveWallLedStrip,
  drawCeilingLedFixtures,
} from '@/src/System/Building_Blocks/Lighting';
import { drawFramedArchitecturalWindow } from '@/src/System/Building_Blocks/Windows';
import {
  drawRainbowStripedWalls,
  drawCellarExteriorMirrorWall,
  drawRhinoBarrierPerspective,
} from '@/src/System/Building_Blocks/Walls_and_Barriers';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

// ============================================================================
// 1. Canonical Floor Foyer Spatial Constants (Re-exported from System/Registry/)
// ============================================================================

export {
  RAMP_X_MAX,
  RAMP_Y_MIN,
  RAMP_Y_MAX,
  SKY_LANDING_X_MIN,
  SKY_LANDING_X_MAX,
  SKY_LANDING_Y_MIN,
  SKY_LANDING_Y_MAX,
  CELLAR_RAMP_X_MIN,
  CELLAR_RAMP_X_MAX,
  CELLAR_RAMP_Y_MIN,
  CELLAR_RAMP_Y_MAX,
  CELLAR_LANDING_X_MIN,
  CELLAR_LANDING_X_MAX,
  CELLAR_LANDING_Y_MIN,
  CELLAR_LANDING_Y_MAX,
  SW_RECT_X_MAX,
  SW_RECT_Y_MAX,
  RAMP_WALL_X,
  RAMP_WALL_Y_MIN,
  RAMP_WALL_Y_MAX,
  SKY_TARCIST_WIDTH,
  CELLAR_TARCIST_WIDTH,
  CELLAR_TARCIST_DEPTH,
  FOYER_FLOOR_WARP_Y_MIN,
  FOYER_FLOOR_WARP_Y_MAX,
  FOYER_SKY_WARP_Y_MIN,
  FOYER_SKY_WARP_Y_MAX,
  PLAYGROUND_WARP_X_MIN_SKY,
  PLAYGROUND_WARP_Y_LOW_MIN,
  PLAYGROUND_WARP_Y_LOW_MAX,
  PLAYGROUND_WARP_Y_HIGH_MIN,
  PLAYGROUND_WARP_Y_HIGH_MAX,
  CELLAR_FLOOR_WARP_Y_MIN,
  CELLAR_FLOOR_WARP_Y_MAX,
  CELLAR_B1_WARP_Y_MIN,
  CELLAR_B1_WARP_Y_MAX,
  CELLAR_TARCIST_TOTAL_STEPS,
  CELLAR_FLOOR_LANDING_Y,
  CELLAR_B1_LANDING_Y,
  CELLAR_TARCIST_X_MIN,
  CELLAR_TARCIST_X_MAX,
  CELLAR_DOOR_Y,
  CELLAR_DOOR_X_MIN,
  CELLAR_DOOR_X_MAX,
  CELLAR_EXTERIOR_MIRROR_X,
  CELLAR_EXTERIOR_MIRROR_Y_MIN,
  CELLAR_EXTERIOR_MIRROR_Y_MAX,
  FOYER_DIMENSIONS,
  FLOOR_FOYER_CONFIG,
  FOYER_CONFIG,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/1st_Floor/Floor_Foyer';

import {
  RAMP_X_MAX,
  RAMP_Y_MIN,
  RAMP_Y_MAX,
  SW_RECT_X_MAX,
  SW_RECT_Y_MAX,
  CELLAR_EXTERIOR_MIRROR_Y_MIN,
  CELLAR_EXTERIOR_MIRROR_Y_MAX,
  FOYER_DIMENSIONS,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/1st_Floor/Floor_Foyer';

// ============================================================================
// 2. Scientific 3-D, 2-D, Polygon & Pixelation Architectural Suites
// ============================================================================

const pinkTile = BuildingBlockTileAI.getTile('ceramic_tile_pink');
const whiteTile = BuildingBlockTileAI.getTile('ceramic_tile_white');

export const FloorFoyer3D = createScientificManor3DModule({
  id: 'Foyer',
  name: 'Floor Foyer 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 45,
  floorPattern: 'checkered_pink_white',
  floorPrimaryColor: pinkTile.colorDay,
  floorSecondaryColor: whiteTile.colorDay,
  wallColorDay: '#f8f5ef',
  wallColorNight: '#1a1d2b',
  trimColor: '#d4af37',
  lighting: {
    ambientDay: '#fffdf7',
    ambientNight: '#171a26',
    ceilingColorDay: '#f8f9fa',
    ceilingColorNight: '#192030',
    lampCount: 8,
    lampColors: ['#fff6cc', '#ffffff'],
    skylightCount: 75,
  },
  features: [
    {
      wall: 'North',
      kind: 'double_door',
      label: '20ft Blue Rainbow Sliding Doors & 5 Transom Windows',
      primaryColor: '#1e40af',
      accentColor: '#d4af37',
    },
    {
      wall: 'South',
      kind: 'archway',
      label: 'Sea-Green Wall & Green-and-Gold Striped Archway to Rugged Play Field',
      primaryColor: '#2E8B57',
      accentColor: '#FFD700',
    },
    {
      wall: 'East',
      kind: 'door',
      label: 'Smooth Plaster East Wall & Grand East Wing Doorway',
      primaryColor: '#d4af37',
      accentColor: '#f8f5ef',
    },
    {
      wall: 'West',
      kind: 'stairs',
      label: '19.5ft Sky Ramp, Rhino Safety Barrier, Cellar Ramp & 20x20 Square Mirror',
      primaryColor: '#add8e6',
      accentColor: '#d4af37',
    },
  ],
});

const baseFloorFoyer2D = createScientificManor2DModule(FloorFoyer3D.spec);

/**
 * Precision 2-D Orthographic Blueprint renderer for the Floor Foyer.
 * Accurately maps the pink-and-white checkered ceramic floor (no rug), 75-skylight bay guides,
 * North Blue Sliding Doors, South Green-and-Gold Archway, West 19.5ft Sky Ramp + Rhino Barrier +
 * Cellar Ramp + 20x20 Mirror, East Wing doorway, and live rider heading vector.
 */
export function drawFloorFoyer2D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  _time: number = 0
): void {
  const lighting: LightingCondition =
    state.lightingMode === 'Night' ? 'Night' : state.lightingMode === 'Evening' ? 'Evening' : 'Day';
  const padding = Math.max(16, Math.round(Math.min(width, height) * 0.06));
  const rx = padding;
  const ry = padding;
  const rw = Math.max(32, width - padding * 2);
  const rh = Math.max(32, height - padding * 2);

  ctx.save();
  ctx.fillStyle = lighting === 'Night' ? '#090d16' : '#181c24';
  ctx.fillRect(0, 0, width, height);

  // 1. Canonical pink-and-white ceramic checkered floor (no rug)
  draw2DCheckeredTileFloor(ctx, rx, ry, rw, rh, 'ceramic_tile_pink', 'ceramic_tile_white', lighting, false);

  // 2. Canonical overhead skylight guides (75-skylight white ceiling representation)
  draw2DSkylightGuides(ctx, rx, ry, rw, rh, lighting, 3, 5);

  // 3. Overhead Sky Foyer mezzanine perimeter projection (dashed brass outline showing Floor<->Sky alignment)
  const mezzInsetX = rw * 0.08;
  const mezzInsetY = rh * 0.08;
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(rx + mezzInsetX, ry + mezzInsetY, rw - mezzInsetX * 2, rh - mezzInsetY * 2);
  ctx.setLineDash([]);

  // 4. Perimeter manor walls
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  ctx.strokeRect(rx, ry, rw, rh);

  // 5. North Wall: 20ft Blue Rainbow Sliding Doors
  const doorW = Math.min(rw * 0.22, 86);
  ctx.fillStyle = '#1e40af';
  ctx.fillRect(rx + (rw - doorW) * 0.5, ry - 4, doorW, 8);
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rx + (rw - doorW) * 0.5, ry - 4, doorW, 8);

  // 6. South Wall: Sea-Green & Gold Striped Archway to Rugged Play Field
  const archW = Math.min(rw * 0.26, 98);
  ctx.fillStyle = '#2E8B57';
  ctx.fillRect(rx + (rw - archW) * 0.5, ry + rh - 4, archW, 8);
  ctx.strokeStyle = '#FFD700';
  ctx.lineWidth = 2;
  ctx.strokeRect(rx + (rw - archW) * 0.5, ry + rh - 4, archW, 8);

  // 7. East Wall: Grand East Wing Doorway
  const eastH = Math.min(rh * 0.18, 64);
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(rx + rw - 4, ry + (rh - eastH) * 0.5, 8, eastH);

  // 8. West Wall: 19.5ft Sky Ramp + Cellar Ramp strip (Y=1320..2000 => top 34% of West wall) + Rhino Barrier + 20x20 Mirror
  const rampStripW = Math.max(10, rw * 0.045);
  const rampTopY = ry;
  const rampH = rh * ((RAMP_Y_MAX - RAMP_Y_MIN) / 2000);
  ctx.fillStyle = '#334155';
  ctx.fillRect(rx + 2, rampTopY, rampStripW, rampH);
  // Brass Rhino Barrier along East edge of ramp
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(rx + 2, rampTopY + 3);
  ctx.lineTo(rx + 2 + rampStripW, rampTopY + 3);
  ctx.lineTo(rx + 2 + rampStripW, rampTopY + rampH);
  ctx.stroke();
  // 20x20 Exterior Square Mirror marker at Y=1340..1360
  const mirrorScreenY = ry + rh * (1 - 1350 / 2000);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(rx + 2 + rampStripW, mirrorScreenY - 5, 5, 10);

  // 9. Live Rider & Poodle Position + Affine Heading Vector
  const dims = PlaceResolverGeneralEngine.getDimensions('Foyer');
  const normX = Math.max(0, Math.min(1, state.gridX / Math.max(1, dims.width)));
  const normY = Math.max(0, Math.min(1, 1 - state.gridY / Math.max(1, dims.height)));
  const px = rx + normX * rw;
  const py = ry + normY * rh;
  const heading = baseFloorFoyer2D.computeRiderHeadingVector(state.rotation || 0, Math.max(14, Math.min(26, Math.min(rw, rh) * 0.055)));

  ctx.save();
  ctx.translate(px, py);
  const rotRad = ((state.rotation || 0) * Math.PI) / 180;
  ctx.rotate(rotRad);
  ctx.fillStyle = '#ff69b4';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -Math.hypot(heading.dx, heading.dy));
  ctx.lineTo(-7, 6);
  ctx.lineTo(7, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  if (width >= 260) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('N', rx + rw * 0.5, Math.max(12, ry - 4));
    ctx.textAlign = 'left';
    ctx.fillText('Floor Foyer [2-D]', rx + 8, ry + 16);
  }

  ctx.restore();
}

export const FloorFoyer2D = {
  ...baseFloorFoyer2D,
  name: 'Floor Foyer 2-D',
  render: (ctx: CanvasRenderingContext2D, width: number, height: number, state: GameState, time: number = 0) => {
    drawFloorFoyer2D(ctx, width, height, state, time);
  },
};

export const FloorFoyerPolygons = createScientificManorPolygonModule(FloorFoyer3D.spec);
export const FloorFoyerPixelations = createScientificManorPixelationModule(FloorFoyer3D.spec, 4);

// ============================================================================
// 3. Calibrated Perspective Renderer (Floor Foyer <-> Sky Foyer Blended)
// ============================================================================

/**
 * Renders the subtle overhead Sky Foyer mezzanine balcony lip & glass rail when
 * standing on the 1st-Floor level, visually uniting the Floor Foyer and Sky Foyer.
 */
function drawOverheadSkyFoyerRim(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  lighting: LightingCondition
): void {
  const rimY = horizonY * 0.56;
  const railHeight = Math.max(12, horizonY * 0.08);
  const insetX = width * 0.14;
  const spanW = width - insetX * 2;

  ctx.save();
  // Mezzanine soffit underside slab
  ctx.fillStyle =
    lighting === 'Night'
      ? 'rgba(54, 24, 46, 0.72)'
      : lighting === 'Evening'
      ? 'rgba(130, 62, 96, 0.65)'
      : 'rgba(248, 200, 220, 0.76)';
  ctx.fillRect(insetX, rimY, spanW, 8);

  // Overhead 7-ft glass balustrade silhouette above the slab
  ctx.fillStyle = lighting === 'Night' ? 'rgba(120, 180, 235, 0.10)' : 'rgba(173, 216, 230, 0.18)';
  ctx.fillRect(insetX, rimY - railHeight, spanW, railHeight);

  // Brass top and bottom handrails
  ctx.strokeStyle = lighting === 'Night' ? '#927932' : '#d4af37';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(insetX, rimY - railHeight);
  ctx.lineTo(insetX + spanW, rimY - railHeight);
  ctx.moveTo(insetX, rimY);
  ctx.lineTo(insetX + spanW, rimY);
  ctx.stroke();

  // Evenly spaced vertical brass stanchions
  const stanchions = 8;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  for (let i = 0; i <= stanchions; i++) {
    const sx = insetX + (spanW * i) / stanchions;
    ctx.moveTo(sx, rimY - railHeight);
    ctx.lineTo(sx, rimY);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawFloorFoyer(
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
  const isEvening = lighting === 'Evening';
  const isUpper = state.level === 'Sky';
  const isCellar = state.level === 'Cellar';

  ctx.save();

  // 1. Canonical Solid White Ceiling with 75 Perspective Skylights & Overhead LEDs
  drawPerspectiveSkylightCeiling(ctx, width, horizon, lighting, {
    specId: 'rasta_manor_foyer_75',
    skylightCount: FOYER_DIMENSIONS.skylightCount,
    ceilingColorDay: '#f8f9fa',
    ceilingColorEvening: '#d4dbe6',
    ceilingColorNight: '#192030',
    depthBands: 20,
  });
  drawCeilingLedFixtures(ctx, width, horizon, lighting, time, 8, '#d4af37');

  // 2. Canonical Pink-and-White Checkered Ceramic Tile Floor (Full 20 depth rows across SD/HD/UHD, NO rug)
  drawPerspectiveCheckeredTileFloor(ctx, width, height, horizon, {
    primaryTileId: 'ceramic_tile_pink',
    secondaryTileId: 'ceramic_tile_white',
    lighting,
    isElevatedLevel: isUpper,
    depthBands: 20,
    columns: 10,
    perspectiveScale: isUpper ? 300 : 500,
    drawGroutLines: true,
  });

  // 3. Perspective architectural guide lines (full 10-ray density across SD/HD/UHD)
  ctx.strokeStyle = isNight ? 'rgba(20, 24, 36, 0.55)' : 'rgba(60, 60, 70, 0.28)';
  ctx.lineWidth = 1.5;
  const perspectiveLimit = 10;
  ctx.beginPath();
  for (let i = -perspectiveLimit; i <= perspectiveLimit; i++) {
    const xOffset = i * (2000 / perspectiveLimit);
    ctx.moveTo(width / 2, horizon);
    ctx.lineTo(width / 2 + xOffset, height);
    ctx.moveTo(width / 2, horizon);
    ctx.lineTo(width / 2 + xOffset, 0);
  }
  ctx.stroke();

  // 4. Overhead Sky Foyer Mezzanine Rim visible from the Floor level (Floor <-> Sky architectural blend)
  if (!isUpper && !isCellar) {
    drawOverheadSkyFoyerRim(ctx, width, horizon, lighting);
  }

  // 5. Canonical Ambient Room Glow Lighting
  drawAmbientRoomGlow(ctx, width, height, horizon, lighting, 'foyer_glow', isUpper);

  // 6. Tarcist Ramp Visuals (19.5ft Sky & Cellar Ramps)
  drawTarcistRamp(ctx, width, height, horizon, state, isUpper, isCellar);

  // 7. Canonical Rainbow Striped Side Walls (Always full 7 stripes across SD, HD, and UHD)
  drawRainbowStripedWalls(ctx, width, height, lighting, 0.2);

  // 8. Canonical Southwest Rectangle Area Wall LED Strip
  if (state.gridX <= 8 && state.gridY <= 828) {
    drawPerspectiveWallLedStrip(ctx, width, horizon, FOYER_DIMENSIONS.width, {
      xRatio: 0.05,
      startYFeet: 0,
      endYFeet: 828,
      spacingFeet: 30,
    });
  }

  // 9. North Wall (Y=2000): 5 Doors & Canonical Framed Transom Windows + 20-ft Blue Rainbow Sliding Doors
  const drawNorthWallWithOpenings = (yPos: number) => {
    const dist = Math.abs(state.gridY - yPos);
    if (dist > 100) return;

    ctx.save();
    const scale = 400 / (dist + 50);
    const wallY = horizon - 150 * scale;
    const wallH = 300 * scale;
    const wallW = width;

    ctx.fillStyle = isNight ? '#374151' : isEvening ? '#6b7280' : '#9ca3af';
    ctx.fillRect(0, wallY, wallW, wallH);

    const numOpenings = 5;
    const openingW = (width / numOpenings) * 0.4;
    for (let i = 0; i < numOpenings; i++) {
      const centerX = (i + 0.5) * (width / numOpenings);
      const doorX = centerX - openingW / 2;
      const doorH = wallH * 0.6;
      const doorY = wallY + wallH - doorH;

      if (i === 2) {
        const centerDoorW = 200 * scale;
        const centerDoorX = width / 2 - centerDoorW / 2;
        renderRainbowSlidingDoors(ctx, {
          x: centerDoorX,
          y: doorY,
          width: centerDoorW,
          height: doorH,
          openProgress: state.blueDoorProgress,
          frameColor: '#00008b',
          glassColor: 'rgba(0, 0, 255, 0.4)',
        });

        // Sky Foyer Relocated Lions Picture & Rabbit Carvings
        if (isUpper) {
          const artX = width * 0.8;
          const artY = wallY + 50 * scale;
          const artW = 100 * scale;
          const artH = 80 * scale;

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(artX, artY, artW, artH);
          ctx.strokeStyle = '#d4af37';
          ctx.lineWidth = Math.max(1.5, 2.5 * scale);
          ctx.strokeRect(artX, artY, artW, artH);
          ctx.fillStyle = '#111827';
          ctx.font = `${Math.max(8, 10 * scale)}px sans-serif`;
          ctx.fillText('Lions & Rabbits', artX + 5 * scale, artY + 20 * scale);
        }
      } else {
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(doorX, doorY, openingW, doorH);
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = Math.max(1, 1.5 * scale);
        ctx.strokeRect(doorX, doorY, openingW, doorH);
      }

      // Canonical Framed Architectural Transom Window above each door
      const winH = wallH * 0.28;
      const winY = wallY + 10 * scale;
      drawFramedArchitecturalWindow(ctx, doorX, winY, openingW, winH, lighting, Math.max(1.5, 2 * scale));
    }
    ctx.restore();
  };

  if (state.direction === 'North' && state.gridY >= 1900) {
    drawNorthWallWithOpenings(2000);
  }

  // 10. South Wall (Y=36): Ultra-smooth Sea Green wall with Wide Green-and-Gold Striped Archway
  if (state.direction === 'South' && state.gridY <= 100) {
    const dist = Math.abs(state.gridY - 36);
    if (dist <= 100) {
      ctx.save();
      const scale = 400 / (dist + 50);
      const wallY = horizon - 150 * scale;
      const wallH = 300 * scale;

      ctx.fillStyle = isNight ? '#1b5134' : '#2E8B57';
      ctx.fillRect(0, wallY, width, wallH);

      const archCenterX = width / 2;
      const archW = 300 * scale;
      const archH = 200 * scale;

      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.moveTo(archCenterX - archW / 2, wallY + wallH);
      ctx.lineTo(archCenterX - archW / 2, wallY + wallH - archH);
      ctx.arc(archCenterX, wallY + wallH - archH, archW / 2, Math.PI, 0);
      ctx.lineTo(archCenterX + archW / 2, wallY + wallH);
      ctx.closePath();
      ctx.fill();

      // Striped green and gold concentric archway bands
      ctx.lineWidth = Math.max(2, 10 * scale);
      for (let i = 0; i < 10; i++) {
        ctx.strokeStyle = i % 2 === 0 ? '#008000' : '#FFD700';
        ctx.beginPath();
        ctx.arc(archCenterX, wallY + wallH - archH, archW / 2 + i * 2 * scale, Math.PI, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 11. East Wall: Grand East Wing Doorway (Floor Level) & Grand Woven Tapestry (Sky Level)
  if (state.direction === 'East') {
    const dist = Math.abs(state.gridX - 2000);
    if (dist <= 100) {
      const scale = 400 / (dist + 50);
      const artW = 400 * scale;
      const artH = 300 * scale;
      const artX = width / 2 - artW / 2;
      const artY = horizon - artH / 2;

      if (isUpper) {
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(artX, artY, artW, artH);
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = Math.max(2, 5 * scale);
        ctx.strokeRect(artX, artY, artW, artH);
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.max(10, 20 * scale)}px sans-serif`;
        ctx.fillText('Grand Tapestry', artX + 20 * scale, artY + 50 * scale);
      } else {
        // Ground-level smooth manor plaster wall & gold-trimmed East Wing doorway
        const wallY = horizon - 150 * scale;
        const wallH = 300 * scale;
        ctx.fillStyle = isNight ? '#262938' : '#efe9df';
        ctx.fillRect(0, wallY, width, wallH);
        const doorW = Math.min(width * 0.28, 180 * scale);
        const doorH = wallH * 0.65;
        const doorX = width / 2 - doorW / 2;
        const doorY = wallY + wallH - doorH;
        ctx.fillStyle = isNight ? '#111827' : '#3b2f2f';
        ctx.fillRect(doorX, doorY, doorW, doorH);
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = Math.max(2, 4 * scale);
        ctx.strokeRect(doorX, doorY, doorW, doorH);
      }
    }
  }

  // 12. West Wall: Decorative Light-Blue/Black Triangular Ramp Wall & Canonical Rhino Safety Barrier (X<=20, Y=1950..2000)
  if (state.gridX <= 20 && state.gridY >= 1950 && state.gridY <= 2000) {
    ctx.save();
    const wallX = width * 0.2;
    const wallY = horizon - 225;
    const wallW = 10;
    const wallH = 450;
    ctx.fillStyle = '#555555';
    ctx.fillRect(wallX, wallY, wallW, wallH);
    for (let i = 0; i < 22; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#add8e6' : '#000000';
      ctx.beginPath();
      ctx.moveTo(wallX, wallY + i * 20);
      ctx.lineTo(wallX + wallW, wallY + i * 20 + 10);
      ctx.lineTo(wallX, wallY + i * 20 + 20);
      ctx.fill();
    }
    if (!isUpper && !isCellar) {
      drawRhinoBarrierPerspective(ctx, wallX + wallW + 6, horizon + 12, Math.min(180, width * 0.18), 58, lighting);
    }
    ctx.restore();
  }

  // 13. Canonical Exterior Wall of Cellar Ramp Entrance with 20x20 Square Mirror (X=20, Y=1340..1360)
  if (!isUpper && !isCellar && state.gridX <= 45 && state.gridY >= 1300 && state.gridY <= 1420) {
    drawCellarExteriorMirrorWall(ctx, width, horizon, state.gridX, state.gridY, state.direction, lighting);
  }

  // 14. Sky Foyer Mezzanine Perimeter Walkway & Canonical Glass Barriers (Sky Level Blend)
  if (isUpper) {
    drawSkyFoyerMezzanine(ctx, width, height, state, time, horizon, isNight, isEvening);
  }

  ctx.restore();
}

export const drawFoyer = drawFloorFoyer;
