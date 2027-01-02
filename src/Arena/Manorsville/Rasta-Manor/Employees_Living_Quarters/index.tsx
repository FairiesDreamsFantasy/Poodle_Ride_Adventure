/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Employees_Living_Quarters/index.tsx
 *
 * Finalized, Flattened Rasta-Manor Employees' Living Quarters Module
 * (preserved at its canonical location).
 *
 * Consolidates:
 * 1. Protected 8-Foot Doorway & Poodle Head-Height Alignment Collision Physics
 *    + interior mahogany corridor and chamber partition collision.
 * 2. Scientific 3-D, 2-D, Polygons, and Pixelations visual suites.
 * 3. Precision Scaled 2-D Orthographic Blueprint renderer (`drawLivingQuarters2D`)
 *    mapping the full 2000x1000 ft world onto any canvas viewport with zero off-screen clipping.
 * 4. Calibrated First-Person 3-D / Simulated-3-D Perspective renderer (`drawLivingQuarters`)
 *    powered by canonical `System/Building_Blocks/` and `System/Items/Objects/`,
 *    maintaining 100% identical procedural artwork across SD, HD (default), and UHD.
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { drawArcadeStaff } from '@/src/Characters/Arcade_Staff/ArcadeStaff';
import { getCachedLocalLinearGradient } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';
import {
  LightingCondition,
  drawPerspectiveCheckeredTileFloor,
  draw2DCheckeredTileFloor,
} from '@/src/System/Building_Blocks/Tiles';
import { drawAmbientRoomGlow, drawCeilingLedFixtures } from '@/src/System/Building_Blocks/Lighting';
import { drawFramedArchitecturalWindow } from '@/src/System/Building_Blocks/Windows';
import {
  drawReceptionDesk2D,
  drawReceptionDesk3D,
  drawDiningTable2D,
  drawDiningTable3D,
  drawArmchair2D,
  drawArmchair3D,
  drawBookshelf2D,
  drawBookshelf3D,
  drawSupervisorBed2D,
  drawSupervisorBed3D,
  drawWritingDesk2D,
  drawWritingDesk3D,
} from '@/src/System/Items/Objects/Furniture';
import {
  drawInsulatedPipesAndHotWaterValve2D,
  drawInsulatedPipesAndHotWaterValve3D,
} from '@/src/System/Items/Objects/Kitchen_Equipment';
import {
  drawFrontLoadingWasher2D,
  drawFrontLoadingWasher3D,
} from '@/src/System/Items/Objects/Appliances';
import {
  drawRetroArcadeCabinet2D,
  drawRetroArcadeCabinet3D,
} from '@/src/System/Items/Objects/Recreation';
import {
  drawRastaMedallionRug2D,
  drawRastaMedallionRug3D,
  drawMeditationPrayerRug2D,
  drawMeditationPrayerRug3D,
} from '@/src/System/Items/Objects/Rugs';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export {
  LIVING_QUARTERS_DIMENSIONS,
  LIVING_QUARTERS_CORRIDOR,
  LIVING_QUARTERS_PARTITIONS,
  LIVING_QUARTERS_EXTERIOR_DOORS,
  LIVING_QUARTERS_ZONES,
  LIVING_QUARTERS_RUGS,
  LIVING_QUARTERS_STAFF_PLACEMENTS,
  resolveLivingQuartersZone,
  EmployeesLivingQuartersRegistry,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/Employees_Living_Quarters';
export type {
  LivingQuartersZoneId,
  LivingQuartersChamberRect,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/Employees_Living_Quarters';

import {
  LIVING_QUARTERS_DIMENSIONS,
  LIVING_QUARTERS_CORRIDOR,
  LIVING_QUARTERS_PARTITIONS,
  LIVING_QUARTERS_EXTERIOR_DOORS,
  LIVING_QUARTERS_RUGS,
  LIVING_QUARTERS_STAFF_PLACEMENTS,
  resolveLivingQuartersZone,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/Employees_Living_Quarters';

// ============================================================================
// 1. Protected Collision Physics (8-ft Doorway & Poodle Head-Height Algorithm)
// ============================================================================

export function handleLivingQuartersCollision(
  gridX: number,
  gridY: number,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  state: GameState
): { isBlocked: boolean; wallDesc: string; msg: string } {
  let isBlocked = false;
  let wallDesc = '';
  let msg = '';

  const width = LIVING_QUARTERS_DIMENSIONS.width;
  const height = LIVING_QUARTERS_DIMENSIONS.height;
  const westDoor = LIVING_QUARTERS_EXTERIOR_DOORS.west;
  const eastDoor = LIVING_QUARTERS_EXTERIOR_DOORS.east;

  // Exterior Boundary & 8-Foot Doorway Clearance Checks
  if (nextX < 0 || nextX > width || nextY < 0 || nextY > height) {
    const isAtWestDoor = nextX <= 0 && nextY >= westDoor.yMin && nextY <= westDoor.yMax;
    const isAtEastDoor = nextX >= width && nextY >= eastDoor.yMin && nextY <= eastDoor.yMax;

    if (isAtWestDoor || isAtEastDoor) {
      const animal = state.ridingAnimal;
      const isRiding = Boolean(animal && animal !== '');

      if (!isRiding) {
        // Human is on foot, can walk through 8-foot doors easily
        isBlocked = false;
      } else {
        // Protected Detailed Poodle Height / Alignment Algorithm
        // - Crafted poodles maintain standardized locked upright heads independent of rider lean.
        // - Legacy Poodle (7.25 ft) lowers/adjusts her head when the rider leans forward.
        const isLegacy = animal === 'Legacy Poodle' || animal === 'legacy';
        const hasAdjustment = isLegacy;

        let headHeight = 10.0; // Default for Abigay Rose Kone
        if (animal === 'Anninne-Amelia Rose Julisus') {
          headHeight = 10.5;
        } else if (animal === 'Dymond Daisy Qin-Reynolds') {
          headHeight = 8.5;
        } else if (animal === 'Abigail Marigold Kenyatta') {
          headHeight = 8.0;
        } else if (isLegacy) {
          headHeight = 7.25;
        }

        if (!hasAdjustment) {
          isBlocked = true;
          wallDesc = `The 8-foot doorway is too low. You are riding ${animal}, which keeps her majestic head perched locked and upright at ${headHeight} feet as an intentional form of art. Because she does not adjust her head when you lean forward, she cannot pass.`;
        } else if (state.isLeaning) {
          if (headHeight <= LIVING_QUARTERS_DIMENSIONS.exteriorDoorHeightFeet) {
            isBlocked = false;
            msg =
              'Your legacy poodle lowers her head as you lean forward, and you pass under the 8-foot doorway.';
          } else {
            isBlocked = true;
            wallDesc = `Even with head adjustment, your massive legacy poodle at ${headHeight} feet cannot squeeze through this 8-foot doorway.`;
          }
        } else {
          isBlocked = true;
          wallDesc =
            'The door frame is 8 feet tall. Although your legacy poodle is 7.25 feet tall, you must lean forward (duck) to guide her majestic head through safely.';
        }
      }
    } else {
      isBlocked = true;
      if (nextY >= height) {
        wallDesc =
          "This is the North wall of the Employees' Living Quarters, lined with tall elegant windows showing the sky and gardens.";
      } else if (nextY <= 0) {
        wallDesc =
          "This is the solid South wall of the Employees' Living Quarters, painted in subtle green, yellow, and red brick designs.";
      } else if (nextX <= 0) {
        wallDesc = 'The West wall is finished in solid mahogany, connecting to the Grand Ballroom.';
      } else if (nextX >= width) {
        wallDesc = 'The East wall has large floor-to-ceiling windows to enjoy the morning sunrise.';
      }
    }
    return { isBlocked, wallDesc, msg };
  }

  // Interior Corridor Mahogany Walls (y = 550..560 North, y = 440..450 South)
  const isCorridorOpening = (x: number): boolean =>
    LIVING_QUARTERS_CORRIDOR.doorOpeningsX.some(op => x >= op.xMin && x <= op.xMax) ||
    x >= LIVING_QUARTERS_CORRIDOR.foyerOpenXMin;

  if (
    nextY >= LIVING_QUARTERS_CORRIDOR.northWallYMin &&
    nextY <= LIVING_QUARTERS_CORRIDOR.northWallYMax
  ) {
    if (!isCorridorOpening(nextX)) {
      isBlocked = true;
      wallDesc = 'You bump into the mahogany wood wall paneling flanking the quiet corridor rooms.';
    }
  }

  if (
    nextY >= LIVING_QUARTERS_CORRIDOR.southWallYMin &&
    nextY <= LIVING_QUARTERS_CORRIDOR.southWallYMax
  ) {
    if (!isCorridorOpening(nextX)) {
      isBlocked = true;
      wallDesc =
        'You bump into the mahogany wood wall paneling separating the hallway from the south living chambers.';
    }
  }

  // Vertical Chamber Partition Walls (x=700..710, x=1100..1110, x=1500..1510)
  for (let i = 0; i < LIVING_QUARTERS_PARTITIONS.length; i++) {
    const part = LIVING_QUARTERS_PARTITIONS[i];
    if (nextX >= part.xMin && nextX <= part.xMax) {
      const inNorthernRoom = nextY > LIVING_QUARTERS_CORRIDOR.northWallYMax;
      const inSouthernRoom = nextY < LIVING_QUARTERS_CORRIDOR.southWallYMin;
      if (inNorthernRoom || inSouthernRoom) {
        isBlocked = true;
        wallDesc =
          i === 2
            ? 'The wood partition wall blocks you.'
            : 'The interior partition wall blocks you.';
        break;
      }
    }
  }

  return { isBlocked, wallDesc, msg };
}

// ============================================================================
// 2. Scientific Visual Suites (3-D, 2-D, Polygons, Pixelations)
// ============================================================================

export const LivingQuarters3D = createScientificManor3DModule({
  id: 'EmployeesLivingQuarters',
  name: "Employees' Living Quarters 3-D",
  manor: 'Rasta-Manor',
  ceilingHeightFeet: LIVING_QUARTERS_DIMENSIONS.ceilingHeightFeet,
  floorPattern: 'ceramic_white',
  floorPrimaryColor: '#fdfbf7',
  floorSecondaryColor: '#f2edd9',
  wallColorDay: '#5c3c24',
  wallColorNight: '#281a12',
  trimColor: '#d4af37',
  lighting: {
    ambientDay: '#fffdf5',
    ambientNight: '#1c1a24',
    ceilingColorDay: '#f7f3ea',
    ceilingColorNight: '#1f1d28',
    lampCount: 6,
    lampColors: ['#fff4cc', '#ffd700'],
    skylightCount: 0,
  },
  features: [
    {
      wall: 'North',
      kind: 'window_row',
      label: 'North Arcade Lounge, Quiet Meditation Nook, Lobby Elevator & Stairway',
      primaryColor: '#87cefa',
      accentColor: '#d4af37',
    },
    {
      wall: 'South',
      kind: 'door',
      label: 'Staff Dining Kitchen (Insulated Hot-Water Pipes), Supervisor Quarters & Laundry Room',
      primaryColor: '#8b5a2b',
      accentColor: '#c00000',
    },
    {
      wall: 'East',
      kind: 'double_door',
      label: 'East Marble Reception Foyer, Circular Rasta Medallion Rug & 8ft Sliding Glass Doors',
      primaryColor: '#f5f5f0',
      accentColor: '#ffd700',
    },
    {
      wall: 'West',
      kind: 'double_door',
      label: '8ft Rastafari-Themed Sliding Wooden Doors to Grand Ballroom',
      primaryColor: '#4e2728',
      accentColor: '#228b22',
    },
  ],
});

const baseLivingQuarters2D = createScientificManor2DModule(LivingQuarters3D.spec);
export const LivingQuartersPolygons = createScientificManorPolygonModule(LivingQuarters3D.spec);
export const LivingQuartersPixelations = createScientificManorPixelationModule(
  LivingQuarters3D.spec
);

// ============================================================================
// 3. Precision Scaled 2-D Orthographic Blueprint Renderer
// ============================================================================

export function drawLivingQuarters2D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number = 0
): void {
  const worldW = LIVING_QUARTERS_DIMENSIONS.width;
  const worldH = LIVING_QUARTERS_DIMENSIONS.height;

  const pad = Math.max(16, Math.round(Math.min(width, height) * 0.05));
  const availW = Math.max(1, width - pad * 2);
  const availH = Math.max(1, height - pad * 2);
  const scale = Math.min(availW / worldW, availH / worldH);
  const mapW = worldW * scale;
  const mapH = worldH * scale;
  const originX = (width - mapW) / 2;
  const originY = (height - mapH) / 2;

  // World-to-canvas coordinate converters (Y-up: North y=1000 is top, South y=0 is bottom)
  const wx = (x: number) => originX + x * scale;
  const wy = (y: number) => originY + (worldH - y) * scale;
  const wRect = (x: number, y: number, w: number, h: number) => ({
    x: wx(x),
    y: wy(y + h),
    w: w * scale,
    h: h * scale,
  });

  ctx.save();
  // Blueprint surround
  ctx.fillStyle = '#181412';
  ctx.fillRect(0, 0, width, height);

  // Base warm ceramic tile floor across 2000x1000 footprint
  draw2DCheckeredTileFloor(
    ctx,
    originX,
    originY,
    mapW,
    mapH,
    'ceramic_tile_cream',
    'ceramic_tile_white',
    'Day'
  );

  // --- North Chambers (y = 560..1000) ---
  // A. Arcade Staff Recreation Lounge (x = 0..700, y = 560..1000)
  const lounge = wRect(0, 560, 700, 440);
  ctx.fillStyle = '#1e0f3d';
  ctx.fillRect(lounge.x, lounge.y, lounge.w, lounge.h);
  // 2 plush armchairs
  const ch1 = wRect(150, 700, 60, 60);
  const ch2 = wRect(250, 700, 60, 60);
  drawArmchair2D(ctx, ch1.x, ch1.y, ch1.w, '#cc3366');
  drawArmchair2D(ctx, ch2.x, ch2.y, ch2.w, '#cc3366');
  // Retro neon Arcade Cabinet
  const cab = wRect(450, 850, 50, 40);
  drawRetroArcadeCabinet2D(ctx, cab.x, cab.y, cab.w, cab.h, time);

  // B. Quiet Meditation Nook & Library (x = 710..1100, y = 560..1000)
  const nook = wRect(710, 560, 390, 440);
  ctx.fillStyle = '#f0ebe1';
  ctx.fillRect(nook.x, nook.y, nook.w, nook.h);
  const bs1 = wRect(720, 850, 22, 120);
  const bs2 = wRect(1068, 850, 22, 120);
  drawBookshelf2D(ctx, bs1.x, bs1.y, bs1.w, bs1.h);
  drawBookshelf2D(ctx, bs2.x, bs2.y, bs2.w, bs2.h);
  drawMeditationPrayerRug2D(
    ctx,
    wx(LIVING_QUARTERS_RUGS.quietMeditationNook.centerX),
    wy(LIVING_QUARTERS_RUGS.quietMeditationNook.centerY),
    LIVING_QUARTERS_RUGS.quietMeditationNook.radius * scale
  );

  // C. Laundry & Utility Lobby (x = 1110..1500, y = 560..1000) — Elevator & Stairway
  const lobby = wRect(1110, 560, 390, 440);
  ctx.fillStyle = '#e8ecef';
  ctx.fillRect(lobby.x, lobby.y, lobby.w, lobby.h);
  // Steel Lobby Elevator Doors
  const elev = wRect(1180, 820, 80, 80);
  ctx.fillStyle = '#b0c4de';
  ctx.fillRect(elev.x, elev.y, elev.w, elev.h);
  ctx.strokeStyle = '#708090';
  ctx.lineWidth = Math.max(1, 2 * scale);
  ctx.strokeRect(elev.x, elev.y, elev.w, elev.h);
  ctx.beginPath();
  ctx.moveTo(elev.x + elev.w / 2, elev.y);
  ctx.lineTo(elev.x + elev.w / 2, elev.y + elev.h);
  ctx.stroke();
  ctx.fillStyle = Math.floor(time / 1000) % 2 === 0 ? '#00e676' : '#444444';
  ctx.beginPath();
  ctx.arc(wx(1220), wy(808), Math.max(2, 4 * scale), 0, Math.PI * 2);
  ctx.fill();
  // Grand Wooden Stairway
  const stair = wRect(1350, 820, 100, 80);
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(stair.x, stair.y, stair.w, stair.h);
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    const sy = stair.y + (stair.h / 8) * i;
    ctx.beginPath();
    ctx.moveTo(stair.x, sy);
    ctx.lineTo(stair.x + stair.w, sy);
    ctx.stroke();
  }

  // --- South Chambers (y = 0..440) ---
  // A. Chef & Staff Dining Area + Kitchen (x = 0..700, y = 0..440)
  const kitchen = wRect(0, 0, 700, 440);
  ctx.fillStyle = '#faf8f5';
  ctx.fillRect(kitchen.x, kitchen.y, kitchen.w, kitchen.h);
  [150, 350, 550].forEach(tx => {
    const tbl = wRect(tx, 200, 80, 50);
    drawDiningTable2D(ctx, tbl.x, tbl.y, tbl.w, tbl.h, 4);
  });
  // Insulated North-wall pipes & Red Hot Water Supply Valve ("ON")
  const pipe = wRect(100, 412, 500, 14);
  drawInsulatedPipesAndHotWaterValve2D(ctx, pipe.x, pipe.y, pipe.w, Math.max(4, pipe.h));

  // B. Supervisor Quarters (x = 710..1100, y = 0..440)
  const sup = wRect(710, 0, 390, 440);
  ctx.fillStyle = '#f0ecd8';
  ctx.fillRect(sup.x, sup.y, sup.w, sup.h);
  const bed = wRect(730, 20, 60, 100);
  drawSupervisorBed2D(ctx, bed.x, bed.y, bed.w, bed.h);
  const desk = wRect(990, 100, 80, 45);
  drawWritingDesk2D(ctx, desk.x, desk.y, desk.w, desk.h);

  // C. Laundry & Linen Room (x = 1110..1500, y = 0..440)
  const laundry = wRect(1110, 0, 390, 440);
  ctx.fillStyle = '#edf2f4';
  ctx.fillRect(laundry.x, laundry.y, laundry.w, laundry.h);
  for (let wxPos = 1140; wxPos <= 1440; wxPos += 60) {
    const wm = wRect(wxPos, 50, 45, 45);
    drawFrontLoadingWasher2D(ctx, wm.x, wm.y, wm.w, time);
  }

  // --- Central Red-Oak Corridor (x = 0..1580, y = 450..550) ---
  const corr = wRect(0, 450, 1580, 100);
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(corr.x, corr.y, corr.w, corr.h);
  ctx.fillStyle = '#a0522d';
  ctx.fillRect(corr.x, corr.y + corr.h * 0.05, corr.w, corr.h * 0.9);
  ctx.strokeStyle = '#5c2e0b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 1; i < 6; i++) {
    const py = corr.y + (corr.h / 6) * i;
    ctx.moveTo(corr.x, py);
    ctx.lineTo(corr.x + corr.w, py);
  }
  ctx.stroke();

  // --- East Marble Reception Foyer (x = 1580..2000, y = 0..1000) ---
  const foyer = wRect(1580, 0, 420, 1000);
  draw2DCheckeredTileFloor(
    ctx,
    foyer.x,
    foyer.y,
    foyer.w,
    foyer.h,
    'ceramic_tile_white',
    'ceramic_tile_cream',
    'Day'
  );
  // Circular Rasta Medallion Rug with completed 5-point center black star!
  drawRastaMedallionRug2D(
    ctx,
    wx(LIVING_QUARTERS_RUGS.rastaMedallion.centerX),
    wy(LIVING_QUARTERS_RUGS.rastaMedallion.centerY),
    LIVING_QUARTERS_RUGS.rastaMedallion.radius * scale
  );
  // Staff Reception Desk
  const rec = wRect(1740, 450, 120, 100);
  drawReceptionDesk2D(ctx, rec.x, rec.y, rec.w, rec.h);

  // Golden Sunlight Beams streaming from North & East Windows
  ctx.save();
  const nSun = getCachedLocalLinearGradient(
    ctx,
    'lq2d_sun_north',
    wx(1780),
    wy(1000),
    wx(1780),
    wy(700),
    [
      [0, 'rgba(255, 223, 0, 0.34)'],
      [1, 'rgba(255, 223, 0, 0.0)'],
    ]
  );
  ctx.fillStyle = nSun;
  ctx.beginPath();
  ctx.moveTo(wx(1600), wy(1000));
  ctx.lineTo(wx(1960), wy(1000));
  ctx.lineTo(wx(1860), wy(700));
  ctx.lineTo(wx(1650), wy(700));
  ctx.closePath();
  ctx.fill();

  const eSun = getCachedLocalLinearGradient(
    ctx,
    'lq2d_sun_east',
    wx(2000),
    wy(500),
    wx(1700),
    wy(500),
    [
      [0, 'rgba(255, 223, 0, 0.28)'],
      [1, 'rgba(255, 223, 0, 0.0)'],
    ]
  );
  ctx.fillStyle = eSun;
  ctx.beginPath();
  ctx.moveTo(wx(2000), wy(900));
  ctx.lineTo(wx(2000), wy(100));
  ctx.lineTo(wx(1700), wy(300));
  ctx.lineTo(wx(1700), wy(700));
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- Mahogany Interior Walls & Partitions ---
  ctx.fillStyle = '#4e3629';
  const wallSegments = [
    [0, 550, 380, 10],
    [420, 550, 510, 10],
    [970, 550, 360, 10],
    [1370, 550, 210, 10],
    [0, 440, 380, 10],
    [420, 440, 510, 10],
    [970, 440, 360, 10],
    [1370, 440, 210, 10],
    [700, 0, 10, 440],
    [700, 560, 10, 440],
    [1100, 0, 10, 440],
    [1100, 560, 10, 440],
    [1500, 0, 10, 440],
    [1500, 560, 10, 440],
  ];
  wallSegments.forEach(([x, y, w, h]) => {
    const r = wRect(x, y, w, h);
    ctx.fillRect(r.x, r.y, Math.max(2, r.w), Math.max(2, r.h));
  });

  // Exterior Frame + Windows + West/East 8-ft Sliding Doors
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.strokeRect(originX, originY, mapW, mapH);

  // North & East Window Strips
  ctx.fillStyle = 'rgba(135, 206, 250, 0.75)';
  [
    [1620, 992, 150, 8],
    [1800, 992, 150, 8],
    [1992, 100, 8, 200],
    [1992, 700, 8, 200],
  ].forEach(([x, y, w, h]) => {
    const r = wRect(x, y, w, h);
    ctx.fillRect(r.x, r.y, Math.max(3, r.w), Math.max(3, r.h));
  });

  // West Rastafari Sliding Wooden Doors (x=0, y=490..510)
  const wDoor = wRect(0, 480, 10, 50);
  ctx.fillStyle = '#228b22';
  ctx.fillRect(wDoor.x, wDoor.y, Math.max(4, wDoor.w), wDoor.h / 3);
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(wDoor.x, wDoor.y + wDoor.h / 3, Math.max(4, wDoor.w), wDoor.h / 3);
  ctx.fillStyle = '#ff2222';
  ctx.fillRect(wDoor.x, wDoor.y + (2 * wDoor.h) / 3, Math.max(4, wDoor.w), wDoor.h / 3);

  // East Double Sliding Glass Doors (x=2000, y=495..505)
  const eDoor = wRect(1990, 480, 10, 50);
  ctx.fillStyle = '#87cefa';
  ctx.fillRect(eDoor.x, eDoor.y, Math.max(4, eDoor.w), eDoor.h);
  ctx.strokeStyle = '#4682b4';
  ctx.strokeRect(eDoor.x, eDoor.y, Math.max(4, eDoor.w), eDoor.h);

  // --- All 5 Arcade Staff Members ---
  LIVING_QUARTERS_STAFF_PLACEMENTS.forEach(staff => {
    drawArcadeStaff(
      ctx,
      staff.variant,
      wx(staff.x),
      wy(staff.y),
      Math.max(0.32, staff.scale * scale * 1.1),
      time
    );
  });

  // --- Player Marker & Orientation ---
  const px = wx(Math.max(0, Math.min(worldW, state.gridX)));
  const py = wy(Math.max(0, Math.min(worldH, state.gridY)));
  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.arc(px, py, Math.max(5, 14 * scale), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Room blueprint title banner
  const activeZone = resolveLivingQuartersZone(state.gridX, state.gridY);
  ctx.fillStyle = 'rgba(20, 16, 14, 0.84)';
  ctx.fillRect(originX, Math.max(4, originY - 22), Math.min(mapW, 380), 18);
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`EMPLOYEES' LIVING QUARTERS [2-D] · ${activeZone}`, originX + 8, Math.max(16, originY - 9));

  ctx.restore();
}

export const LivingQuarters2D = {
  ...baseLivingQuarters2D,
  render: drawLivingQuarters2D,
};

// ============================================================================
// 4. Calibrated First-Person 3-D / Simulated-3-D Perspective Renderer
// ============================================================================

export function drawLivingQuarters(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  const hour = new Date().getHours();
  const isNight = hour >= 20 || hour < 6;
  const lighting: LightingCondition = isNight
    ? 'Night'
    : hour >= 17 || hour < 8
      ? 'Evening'
      : 'Day';
  const horizon = height * 0.44;
  const zone = resolveLivingQuartersZone(state.gridX, state.gridY);

  ctx.save();

  // 1. Ceiling & Base Perspective Shell
  const ceilingColor =
    zone === 'ArcadeStaffLounge'
      ? '#160a2e'
      : isNight
        ? '#231f2a'
        : '#f7f3ea';
  ctx.fillStyle = ceilingColor;
  ctx.fillRect(0, 0, width, horizon * 0.48);

  // Back & side walls tuned per chamber
  let wallColor = isNight ? '#3a261b' : '#6e4730';
  let primaryTileId = 'ceramic_tile_cream';
  let secondaryTileId = 'ceramic_tile_white';

  if (zone === 'EastMarbleFoyer') {
    wallColor = isNight ? '#2b2d38' : '#f1ede4';
    primaryTileId = 'ceramic_tile_white';
    secondaryTileId = 'ceramic_tile_cream';
  } else if (zone === 'RedOakCorridor') {
    wallColor = isNight ? '#321e14' : '#5c341e';
    primaryTileId = 'hardwood_plank';
    secondaryTileId = 'hardwood_plank';
  } else if (zone === 'ArcadeStaffLounge') {
    wallColor = '#211044';
    primaryTileId = 'ceramic_tile_checkered';
    secondaryTileId = 'ceramic_tile_dishwasher';
  } else if (zone === 'QuietMeditationNook') {
    wallColor = isNight ? '#2f2b24' : '#ece5d6';
    primaryTileId = 'ceramic_tile_cream';
    secondaryTileId = 'ceramic_tile_cream';
  } else if (zone === 'LaundryUtilityLobby' || zone === 'LaundryLinenRoom') {
    wallColor = isNight ? '#283038' : '#dfe7ec';
    primaryTileId = 'ceramic_tile_white';
    secondaryTileId = 'ceramic_tile_kitchen';
  } else if (zone === 'StaffDiningKitchen') {
    wallColor = isNight ? '#302b26' : '#f6f1e7';
    primaryTileId = 'ceramic_tile_kitchen';
    secondaryTileId = 'ceramic_tile_cream';
  } else if (zone === 'SupervisorQuarters') {
    wallColor = isNight ? '#2e251d' : '#e6dcc5';
    primaryTileId = 'ceramic_tile_cream';
    secondaryTileId = 'ceramic_tile_white';
  }

  // Back wall backdrop
  const wallTop = horizon * 0.22;
  ctx.fillStyle = wallColor;
  ctx.fillRect(0, wallTop, width, horizon - wallTop);

  // Subtle side perspective walls for strong 3-D room depth
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width * 0.16, wallTop);
  ctx.lineTo(width * 0.16, horizon);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(width, 0);
  ctx.lineTo(width * 0.84, wallTop);
  ctx.lineTo(width * 0.84, horizon);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Gold crown & baseboard trim
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(width * 0.16, wallTop, width * 0.68, 4);
  ctx.fillRect(width * 0.16, horizon - 5, width * 0.68, 5);

  // 2. Canonical Perspective Tiled Floor
  drawPerspectiveCheckeredTileFloor(ctx, width, height, horizon, {
    primaryTileId,
    secondaryTileId,
    lighting,
    columns: 10,
    depthBands: 18,
    drawGroutLines: true,
  });

  // Ceiling LED Fixtures & Ambient Lighting
  drawCeilingLedFixtures(ctx, width, horizon, lighting, time / 1000, 4);
  drawAmbientRoomGlow(ctx, width, height, horizon, lighting, 'living_quarters_glow');

  // 3. Zone-Specific Canonical Architectural Features, Objects & Staff
  const floorMidY = horizon + (height - horizon) * 0.48;
  const floorFarY = horizon + (height - horizon) * 0.22;

  if (zone === 'EastMarbleFoyer') {
    // Tall North & East sunlit windows
    drawFramedArchitecturalWindow(
      ctx,
      width * 0.2,
      wallTop + 14,
      width * 0.16,
      (horizon - wallTop) * 0.66,
      lighting
    );
    drawFramedArchitecturalWindow(
      ctx,
      width * 0.64,
      wallTop + 14,
      width * 0.16,
      (horizon - wallTop) * 0.66,
      lighting
    );

    // Golden sunlight streaming across the marble floor
    const sunGrad = getCachedLocalLinearGradient(
      ctx,
      'lq3d_foyer_sun',
      width * 0.5,
      wallTop,
      width * 0.5,
      height * 0.85,
      [
        [0, 'rgba(255, 223, 0, 0.28)'],
        [1, 'rgba(255, 223, 0, 0.0)'],
      ]
    );
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.moveTo(width * 0.2, wallTop + 14);
    ctx.lineTo(width * 0.8, wallTop + 14);
    ctx.lineTo(width * 0.92, height * 0.85);
    ctx.lineTo(width * 0.08, height * 0.85);
    ctx.closePath();
    ctx.fill();

    // East 8-ft Double Sliding Glass Doors centered on back wall when facing East
    if (state.direction === 'East') {
      const dw = width * 0.2;
      const dh = (horizon - wallTop) * 0.78;
      ctx.fillStyle = 'rgba(135, 206, 250, 0.45)';
      ctx.fillRect(width * 0.5 - dw / 2, horizon - dh, dw, dh);
      ctx.strokeStyle = '#4682b4';
      ctx.lineWidth = 3;
      ctx.strokeRect(width * 0.5 - dw / 2, horizon - dh, dw, dh);
      ctx.beginPath();
      ctx.moveTo(width * 0.5, horizon - dh);
      ctx.lineTo(width * 0.5, horizon);
      ctx.stroke();
    }

    // Circular Rasta Medallion Rug (with mathematically complete 5-point center black star!)
    drawRastaMedallionRug3D(ctx, width * 0.5, floorMidY + 26, width * 0.24, height * 0.11);

    // Staff Reception Desk & Althea Rose (Var 1)
    drawReceptionDesk3D(ctx, width * 0.5, floorFarY + 22, width * 0.24, height * 0.13);
    drawArcadeStaff(ctx, 1, width * 0.36, floorFarY + 24, Math.min(width, height) / 460, time);
  } else if (zone === 'RedOakCorridor') {
    // Mahogany corridor doorway portals flanking North & South + West Rastafari Sliding Doors
    if (state.direction === 'West') {
      const dw = width * 0.22;
      const dh = (horizon - wallTop) * 0.76;
      const dx = width * 0.5 - dw / 2;
      const dy = horizon - dh;
      ctx.fillStyle = '#4e2728';
      ctx.fillRect(dx - 8, dy - 8, dw + 16, dh + 8);
      // Rastafari Green / Gold / Red wooden door panels
      ctx.fillStyle = '#228b22';
      ctx.fillRect(dx, dy, dw, dh / 3);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(dx, dy + dh / 3, dw, dh / 3);
      ctx.fillStyle = '#c00000';
      ctx.fillRect(dx, dy + (2 * dh) / 3, dw, dh / 3);
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2;
      ctx.strokeRect(dx, dy, dw, dh);
    } else {
      // Corridor oak doors leading into the 6 private staff chambers
      [0.28, 0.5, 0.72].forEach(frac => {
        const dw = width * 0.11;
        const dh = (horizon - wallTop) * 0.68;
        ctx.fillStyle = '#3b2114';
        ctx.fillRect(width * frac - dw / 2, horizon - dh, dw, dh);
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 2;
        ctx.strokeRect(width * frac - dw / 2, horizon - dh, dw, dh);
      });
    }
  } else if (zone === 'ArcadeStaffLounge') {
    // Neon wall strip
    ctx.strokeStyle = '#00f2ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(width * 0.16, wallTop + 22);
    ctx.lineTo(width * 0.84, wallTop + 22);
    ctx.stroke();

    // Retro Neon Arcade Cabinet + 2 plush armchairs
    drawArmchair3D(ctx, width * 0.28, floorMidY, width * 0.13, height * 0.14, '#cc3366');
    drawRetroArcadeCabinet3D(ctx, width * 0.5, floorFarY + 26, width * 0.16, height * 0.26, time);
    drawArmchair3D(ctx, width * 0.72, floorMidY, width * 0.13, height * 0.14, '#cc3366');

    // Nesta Shoshana (Var 3) & Kenzo Shinto (Var 6)
    drawArcadeStaff(ctx, 3, width * 0.4, floorFarY + 34, Math.min(width, height) / 480, time);
    drawArcadeStaff(ctx, 6, width * 0.6, floorFarY + 34, Math.min(width, height) / 480, time);
  } else if (zone === 'QuietMeditationNook') {
    // Twin bookshelves flanking a quiet window
    drawBookshelf3D(ctx, width * 0.28, horizon + 8, width * 0.14, (horizon - wallTop) * 0.78);
    drawFramedArchitecturalWindow(
      ctx,
      width * 0.42,
      wallTop + 16,
      width * 0.16,
      (horizon - wallTop) * 0.62,
      lighting
    );
    drawBookshelf3D(ctx, width * 0.72, horizon + 8, width * 0.14, (horizon - wallTop) * 0.78);

    // Round Green Meditation Prayer Rug + Marcus Jah-B (Var 5)
    drawMeditationPrayerRug3D(ctx, width * 0.5, floorMidY + 12, width * 0.18, height * 0.08);
    drawArcadeStaff(ctx, 5, width * 0.5, floorMidY + 4, Math.min(width, height) / 500, time);
  } else if (zone === 'LaundryUtilityLobby') {
    // Steel Rasta-Manor Lobby Elevator Doors
    const ex = width * 0.26;
    const ew = width * 0.2;
    const eh = (horizon - wallTop) * 0.78;
    ctx.fillStyle = '#b0c4de';
    ctx.fillRect(ex, horizon - eh, ew, eh);
    ctx.strokeStyle = '#708090';
    ctx.lineWidth = 3;
    ctx.strokeRect(ex, horizon - eh, ew, eh);
    ctx.beginPath();
    ctx.moveTo(ex + ew / 2, horizon - eh);
    ctx.lineTo(ex + ew / 2, horizon);
    ctx.stroke();
    // Pulsing floor indicator
    ctx.fillStyle = Math.floor(time / 1000) % 2 === 0 ? '#00e676' : '#444444';
    ctx.beginPath();
    ctx.arc(ex + ew / 2, horizon - eh - 10, 5, 0, Math.PI * 2);
    ctx.fill();

    // Grand Wooden Stairway ascending on the right
    const sx = width * 0.54;
    const sw = width * 0.22;
    const sh = (horizon - wallTop) * 0.78;
    for (let s = 0; s < 8; s++) {
      const stepY = horizon - (sh / 8) * (s + 1);
      const inset = s * 3;
      ctx.fillStyle = s % 2 === 0 ? '#6b4226' : '#5c3a21';
      ctx.fillRect(sx + inset, stepY, sw - inset * 2, sh / 8);
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + inset, stepY, sw - inset * 2, sh / 8);
    }
  } else if (zone === 'StaffDiningKitchen') {
    // North-wall Insulated Pipes + Red Valve "Hot water supply: ON"
    drawInsulatedPipesAndHotWaterValve3D(ctx, width * 0.2, wallTop + 34, width * 0.6);

    // 3 Oak Dining Tables + Little Rahula (Var 8)
    drawDiningTable3D(ctx, width * 0.3, floorMidY, width * 0.17, height * 0.14);
    drawDiningTable3D(ctx, width * 0.5, floorFarY + 34, width * 0.18, height * 0.13);
    drawDiningTable3D(ctx, width * 0.7, floorMidY, width * 0.17, height * 0.14);
    drawArcadeStaff(ctx, 8, width * 0.5, floorMidY + 10, Math.min(width, height) / 560, time);
  } else if (zone === 'SupervisorQuarters') {
    drawFramedArchitecturalWindow(
      ctx,
      width * 0.42,
      wallTop + 16,
      width * 0.16,
      (horizon - wallTop) * 0.58,
      lighting
    );
    drawSupervisorBed3D(ctx, width * 0.34, floorMidY + 8, width * 0.22, height * 0.18);
    drawWritingDesk3D(ctx, width * 0.68, floorMidY + 4, width * 0.18, height * 0.15);
  } else if (zone === 'LaundryLinenRoom') {
    // Row of 4 visible front-loading commercial washing machines
    [0.26, 0.42, 0.58, 0.74].forEach(frac => {
      drawFrontLoadingWasher3D(ctx, width * frac, floorFarY + 40, width * 0.12, height * 0.18, time);
    });
  }

  ctx.restore();
}
