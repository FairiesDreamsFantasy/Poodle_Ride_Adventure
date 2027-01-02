/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Communal_Store/index.tsx
 *
 * Finalized, Flattened Rasta-Manor Communal Store Module (West of The Grand Playground).
 * Integrates 1st Floor (25 ft) + 2nd Floor Mezzanine Level (20 ft, Sky view) inside
 * the 45-foot 400% fire-resistant shell, powered cleanly by System/Building_Blocks/
 * and System/Items/Objects/:
 * - Walls_and_Barriers: 400% fire-resistant stacked ceramic wall, 6 brass-banded structural
 *   pillars supporting the 2nd floor, North 18ft rainbow roll-up delivery gate, floor Cellar
 *   Goods Shutter, and 2nd-floor perimeter brass-railed glass overlook.
 * - Windows & Lighting: Double-paned scenic windows & warm overhead store fixtures.
 * - Flooring & Items: Gloss hardwood planks + 3 Rasta-Manor communal booths & clerks.
 */

import type { Direction, GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import type { TransitionResult } from '@/src/System/Engine/Transitions';
import {
  COMMUNAL_STORE_DIMENSIONS,
  COMMUNAL_STORE_PILLARS,
  COMMUNAL_STORE_BOOTHS,
  COMMUNAL_STORE_CELLAR_SHUTTER,
  COMMUNAL_STORE_SKY_STAIRWAY,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/Communal_Store';
import { type LightingCondition } from '@/src/System/Building_Blocks/Tiles';
import { drawFramedArchitecturalWindow } from '@/src/System/Building_Blocks/Windows';
import { drawCeilingLedFixtures } from '@/src/System/Building_Blocks/Lighting';
import {
  drawStackedCeramicTileWall,
  drawStructuralBrassPillar,
  drawRainbowRollupDeliveryGate,
  drawCellarGoodsShutter,
  drawBrassRailingSegment,
} from '@/src/System/Building_Blocks/Walls_and_Barriers';
import { drawCommunalStoreBooth } from '@/src/System/Items/Objects/Furniture';
import { getCachedLocalLinearGradient } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export {
  COMMUNAL_STORE_DIMENSIONS,
  COMMUNAL_STORE_PILLARS,
  COMMUNAL_STORE_BOOTHS,
  COMMUNAL_STORE_CELLAR_SHUTTER,
  COMMUNAL_STORE_SKY_STAIRWAY,
};

export const CommunalStore3D = createScientificManor3DModule({
  id: 'CommunalStore',
  name: 'Communal Store 3-D (2-Floor)',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: COMMUNAL_STORE_DIMENSIONS.totalCeilingHeightFeet,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#734829',
  floorSecondaryColor: '#4e2f19',
  wallColorDay: '#4a3b2b',
  wallColorNight: '#2a2015',
  trimColor: '#d4af37',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#fff9eb',
    ambientNight: '#1d1610',
    ceilingColorDay: '#524232',
    ceilingColorNight: '#1f1710',
    lampCount: 6,
    lampColors: ['#fff4b8', '#ffffff'],
    skylightCount: 12,
  },
  features: [
    { wall: 'North', kind: 'door', label: '18ft Rainbow Roll-Up Gate & Glass Doors to Front Porch', primaryColor: '#ffd700', accentColor: '#38bdf8' },
    { wall: 'East', kind: 'door', label: 'Welcoming Sliding Glass Doors to Grand Playground', primaryColor: '#bae6fd', accentColor: '#d4af37' },
    { wall: 'West', kind: 'door', label: 'Welcoming Sliding Glass Doors to West Manor Path', primaryColor: '#bae6fd', accentColor: '#d4af37' },
    { wall: 'Center', kind: 'pillar_row', label: '6 Brass-Banded Pillars Supporting 20ft Upper Gallery Level', primaryColor: '#777777', accentColor: '#d4af37', count: 6 },
    { wall: 'South', kind: 'balcony_overlook', label: '2nd-Floor Gallery Overlooking 1st-Floor Communal Booths', primaryColor: '#d4af37' },
  ],
});

export const CommunalStore2D = createScientificManor2DModule(CommunalStore3D.spec);
export const CommunalStorePolygons = createScientificManorPolygonModule(CommunalStore3D.spec);
export const CommunalStorePixelations = createScientificManorPixelationModule(CommunalStore3D.spec, 4);

export const CommunalStoreAnimations = {
  name: 'Communal Store 2-Floor Finalized Module',
  CommunalStore3D,
  CommunalStore2D,
  CommunalStorePolygons,
  CommunalStorePixelations,
} as const;

export function drawCommunalStore(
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
  const isSecondFloor = state.level === 'Sky';

  ctx.save();

  // 1. 400% Fire-Resistant Stacked Ceramic Tile Walls (canonical Walls_and_Barriers)
  drawStackedCeramicTileWall(ctx, width, horizon, lighting, 40, 20);

  // Subtle architectural stamp
  ctx.font = '10px monospace';
  ctx.fillStyle = isNight ? 'rgba(255,50,50,0.18)' : 'rgba(255,50,50,0.32)';
  ctx.fillText('FIRE-RESISTANT 400% STANDARD', 20, 25);
  ctx.fillText(
    isSecondFloor
      ? 'LEVEL 2 GALLERY (20FT HEIGHT) • OVERLOOKING 1ST FLOOR (25FT)'
      : 'HEIGHT LIMIT: 45FT (1ST FLOOR: 25FT / 2ND FLOOR: 20FT)',
    20,
    40
  );

  // Overhead warm ceiling lamps
  drawCeilingLedFixtures(ctx, width, horizon * 0.48, lighting, time / 1000, 6, '#d4af37');

  // 2. Floor surface (Hardwood planks with ceramic gloss or 2nd-floor blended glass overlook)
  ctx.fillStyle = isNight ? '#3a2212' : '#734829';
  ctx.fillRect(0, horizon, width, height - horizon);

  ctx.strokeStyle = isNight ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 50) {
    ctx.moveTo(x, horizon);
    ctx.lineTo(x, height);
  }
  ctx.stroke();

  ctx.strokeStyle = isNight ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = horizon; y < height; y += 40) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // Mirror ceramic gloss overlay
  ctx.fillStyle = getCachedLocalLinearGradient(
    ctx,
    `communal_gloss|${Math.round(width)}|${Math.round(horizon)}|${Math.round(height)}`,
    0,
    horizon,
    width,
    height,
    [
      [0, 'rgba(255,255,255,0.0)'],
      [0.3, 'rgba(255,255,255,0.04)'],
      [0.35, 'rgba(255,255,255,0.08)'],
      [0.4, 'rgba(255,255,255,0.0)'],
      [0.7, 'rgba(255,255,255,0.05)'],
      [1, 'rgba(255,255,255,0.0)'],
    ]
  );
  ctx.fillRect(0, horizon, width, height - horizon);

  // 3. Double-Paned Scenic Windows (canonical Windows)
  drawFramedArchitecturalWindow(ctx, 30, horizon - 120, 80, 80, lighting, 4);
  drawFramedArchitecturalWindow(ctx, width - 110, horizon - 120, 80, 80, lighting, 4);

  if (isSecondFloor) {
    // 2nd Floor (20ft Gallery Level) blended over 1st Floor below:
    // Central glass overlook well + brass safety railing looking down on the 3 booths
    const wellX = width * 0.16;
    const wellW = width * 0.68;
    const wellY = horizon + 26;
    const wellH = (height - horizon) * 0.56;
    ctx.fillStyle = isNight ? 'rgba(15, 23, 42, 0.48)' : 'rgba(173, 216, 230, 0.22)';
    ctx.fillRect(wellX, wellY, wellW, wellH);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.strokeRect(wellX, wellY, wellW, wellH);

    // Mini view of 1st floor booths directly beneath the glass atrium
    ctx.save();
    ctx.globalAlpha = 0.55;
    for (const booth of COMMUNAL_STORE_BOOTHS) {
      drawCommunalStoreBooth(ctx, width * booth.xRatio, wellY + wellH * 0.55, booth.widthPx * 0.55, booth.title, booth.primaryColor, booth.accentColor);
    }
    ctx.restore();

    drawBrassRailingSegment(ctx, wellX, wellX + wellW, wellY, 16, 28, '#d4af37');
  } else {
    // 1st Floor (25ft Ground Market):
    // All 6 Brass-Banded Support Pillars holding the 2nd floor
    const pillarColumns = [0.18, 0.34, 0.5, 0.66, 0.82, 0.91];
    pillarColumns.forEach((ratio) => {
      drawStructuralBrassPillar(ctx, width * ratio, 0, horizon + 50, 15, lighting, 'communal_pillar');
    });

    // North 18ft Rainbow Roll-Up Delivery Gate & Floor Cellar Shutter (canonical Barriers)
    drawRainbowRollupDeliveryGate(ctx, 20, horizon - 140, 120, 140);
    drawCellarGoodsShutter(ctx, width * 0.45, height - 90, 140, 70);

    // 3 Communal Store Booths with Dreadlocked Clerks (canonical Furniture)
    for (const booth of COMMUNAL_STORE_BOOTHS) {
      drawCommunalStoreBooth(ctx, width * booth.xRatio, horizon - 20, booth.widthPx, booth.title, booth.primaryColor, booth.accentColor);
    }

    // South-West Brass Gallery Stairway Access to Floor 2
    ctx.fillStyle = isNight ? '#334155' : '#64748b';
    ctx.fillRect(14, height - 74, 48, 60);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, height - 74, 48, 60);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 7px monospace';
    ctx.fillText('2F STAIRS', 18, height - 38);

    // 3 Welcoming Sliding Glass Doors (East -> Playground, West -> West Manor Path, North -> Front Porch)
    ctx.strokeStyle = 'rgba(100,200,255,0.8)';
    ctx.lineWidth = 4;
    ctx.fillStyle = 'rgba(200,240,255,0.15)';
    // East
    ctx.strokeRect(width - 40, horizon - 100, 30, 200);
    ctx.fillRect(width - 40, horizon - 100, 30, 200);
    ctx.beginPath();
    ctx.moveTo(width - 25, horizon - 100);
    ctx.lineTo(width - 25, horizon + 100);
    ctx.stroke();
    // West
    ctx.strokeRect(10, horizon - 100, 30, 200);
    ctx.fillRect(10, horizon - 100, 30, 200);
    ctx.beginPath();
    ctx.moveTo(25, horizon - 100);
    ctx.lineTo(25, horizon + 100);
    ctx.stroke();
    // North
    const nX = width * 0.49;
    const nY = horizon - 140;
    const nW = 75;
    const nH = 140;
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 3;
    ctx.strokeRect(nX, nY, nW, nH);
    ctx.fillStyle = 'rgba(180, 230, 255, 0.25)';
    ctx.fillRect(nX, nY, nW, nH);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#444444';
    ctx.beginPath();
    ctx.moveTo(nX + nW / 2, nY);
    ctx.lineTo(nX + nW / 2, nY + nH);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 8px sans-serif';
    ctx.fillText('EAST WING', width - 60, horizon - 110);
    ctx.fillText('WEST WING', 15, horizon - 110);
    ctx.fillText('Poodle Ride Welcoming Glass Doors', nX - 45, nY - 15);
  }

  ctx.restore();
}

export function handleCommunalStoreCollision(
  _gridX: number,
  _gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar'
): { isBlocked: boolean; wallDesc: string; msg: string } {
  let isBlocked = false;
  let wallDesc = '';
  let msg = '';

  const dims = PlaceResolverGeneralEngine.getDimensions('CommunalStore');
  const width = dims.width || COMMUNAL_STORE_DIMENSIONS.width;
  const height = dims.height || COMMUNAL_STORE_DIMENSIONS.height;

  // All 6 Structural Support Pillars (supporting the 20ft 2nd floor)
  for (const pillar of COMMUNAL_STORE_PILLARS) {
    const distance = Math.hypot(nextX - pillar.x, nextY - pillar.y);
    if (distance < pillar.radius) {
      return {
        isBlocked: true,
        wallDesc:
          'A sturdy structural support pillar crafted with dark metallic gold bands and brass rings prevents you from passing here.',
        msg: '',
      };
    }
  }

  if (level === 'Floor') {
    for (const booth of COMMUNAL_STORE_BOOTHS) {
      if (nextX >= booth.xMin && nextX <= booth.xMax && nextY >= booth.yMin && nextY <= booth.yMax) {
        return {
          isBlocked: true,
          wallDesc: `You approach the beautifully polished counter of the ${booth.title} booth. The friendly dreadlocked clerk in a vintage dress smiles warmly.`,
          msg: '',
        };
      }
    }

    if (
      nextX >= COMMUNAL_STORE_CELLAR_SHUTTER.xMin &&
      nextX <= COMMUNAL_STORE_CELLAR_SHUTTER.xMax &&
      nextY >= COMMUNAL_STORE_CELLAR_SHUTTER.yMin &&
      nextY <= COMMUNAL_STORE_CELLAR_SHUTTER.yMax
    ) {
      msg = 'You gallop smoothly over the heavy golden brass frame of the cellar goods shutter.';
    }
  }

  if (nextX < 0 || nextX > width || nextY < 0 || nextY > height) {
    const isAtEastDoor = level === 'Floor' && nextY >= 990 && nextY <= 1010;
    const isAtWestDoor = level === 'Floor' && nextY >= 990 && nextY <= 1010;
    const isAtNorthDoor = level === 'Floor' && nextX >= 490 && nextX <= 510;
    const isAtNorthRollupGate = level === 'Floor' && nextX >= 20 && nextX <= 60;

    if (
      (nextX >= width && isAtEastDoor) ||
      (nextX <= 0 && isAtWestDoor) ||
      (nextY >= height && (isAtNorthDoor || isAtNorthRollupGate))
    ) {
      isBlocked = false;
    } else {
      isBlocked = true;
      if (nextX <= 0) {
        wallDesc = 'A solid, fire-resistant ceramic tile wall. A sliding glass door is centered at 1000 feet.';
      } else if (nextX >= width) {
        wallDesc = 'A solid, fire-resistant ceramic tile wall. A sliding glass door is centered at 1000 feet.';
      } else if (nextY >= height) {
        wallDesc =
          'A massive 45-foot-high fire-resistant wall at the north end of the communal store. Welcoming glass sliding doors are centered at 500 feet.';
      } else if (nextY <= 0) {
        wallDesc =
          'A solid, fire-resistant ceramic tile wall looking south with large clear window frames overlooking the gardens.';
      }
    }
  }

  return { isBlocked, wallDesc, msg };
}

export const handleCommunalStoreTransitions = (
  _gridX: number,
  _gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number }
): TransitionResult | null => {
  // Stairway between 1st Floor (25ft) and 2nd Floor Gallery (20ft, Sky)
  const atStairway =
    nextX >= COMMUNAL_STORE_SKY_STAIRWAY.xMin &&
    nextX <= COMMUNAL_STORE_SKY_STAIRWAY.xMax &&
    nextY >= COMMUNAL_STORE_SKY_STAIRWAY.yMin &&
    nextY <= COMMUNAL_STORE_SKY_STAIRWAY.yMax;
  if (level === 'Floor' && direction === 'South' && atStairway) {
    return {
      nextArea: 'CommunalStore',
      nextX: 30,
      nextY: 160,
      nextLevel: 'Sky',
      nextDoorwayStep: 0,
      msg: 'You ascend to the 2nd Floor gallery level of the Communal Store overlooking the shops below.',
      isBlocked: false,
      shouldBark: false,
      barkMsg: '',
      barkCount: 1,
      isRampStep: false,
      isDescending: false,
    };
  }
  if (level === 'Sky' && direction === 'South' && atStairway) {
    return {
      nextArea: 'CommunalStore',
      nextX: 30,
      nextY: 160,
      nextLevel: 'Floor',
      nextDoorwayStep: 0,
      msg: 'You descend back to the 1st Floor marketplace of the Communal Store.',
      isBlocked: false,
      shouldBark: false,
      barkMsg: '',
      barkCount: 1,
      isRampStep: false,
      isDescending: true,
    };
  }

  if (level !== 'Floor') return null;

  // 1. East Door -> Grand Playground
  if (direction === 'East' && nextX >= currentDims.width && nextY >= 990 && nextY <= 1010) {
    if (doorwayStep === 6) {
      return {
        nextArea: 'TheGrandPlayground',
        nextX: 20,
        nextY,
        nextLevel: level,
        nextDoorwayStep: 0,
        msg: 'The welcoming glass sliding doors partition open, and you gallop into the Grand Indoor Playground.',
        isBlocked: false,
        shouldBark: false,
        barkMsg: '',
        barkCount: 1,
        isRampStep: false,
        isDescending: false,
      };
    }
    return {
      nextArea: 'CommunalStore',
      nextX: currentDims.width - 1,
      nextY,
      nextLevel: level,
      nextDoorwayStep: doorwayStep + 1,
      msg: '',
      isBlocked: false,
      shouldBark: true,
      barkMsg: 'The Poodle Barks Elegantly',
      barkCount: 1,
      isRampStep: false,
      isDescending: false,
    };
  }

  // 2. West Door -> West Manor Path
  if (direction === 'West' && nextX <= 0 && nextY >= 990 && nextY <= 1010) {
    if (doorwayStep === 6) {
      return {
        nextArea: 'WestManorPath',
        nextX: 40,
        nextY: 1500,
        nextLevel: level,
        nextDoorwayStep: 0,
        msg: 'The glass sliding doors roll open smoothly, and you step out onto the quiet brick West Manor Path.',
        isBlocked: false,
        shouldBark: false,
        barkMsg: '',
        barkCount: 1,
        isRampStep: false,
        isDescending: false,
      };
    }
    return {
      nextArea: 'CommunalStore',
      nextX: 1,
      nextY,
      nextLevel: level,
      nextDoorwayStep: doorwayStep + 1,
      msg: '',
      isBlocked: false,
      shouldBark: true,
      barkMsg: 'The Poodle Barks Elegantly',
      barkCount: 1,
      isRampStep: false,
      isDescending: false,
    };
  }

  // 3. North Door -> Front Porch
  if (direction === 'North' && nextY >= currentDims.height && nextX >= 490 && nextX <= 510) {
    if (doorwayStep === 6) {
      return {
        nextArea: 'FrontPorch',
        nextX: 1000,
        nextY: 20,
        nextLevel: level,
        nextDoorwayStep: 0,
        msg: 'You step through the welcoming glass sliding doors onto the expansive Front Porch.',
        isBlocked: false,
        shouldBark: false,
        barkMsg: '',
        barkCount: 1,
        isRampStep: false,
        isDescending: false,
      };
    }
    return {
      nextArea: 'CommunalStore',
      nextX,
      nextY: currentDims.height - 1,
      nextLevel: level,
      nextDoorwayStep: doorwayStep + 1,
      msg: '',
      isBlocked: false,
      shouldBark: true,
      barkMsg: 'The Poodle Barks Elegantly',
      barkCount: 1,
      isRampStep: false,
      isDescending: false,
    };
  }

  return null;
};
