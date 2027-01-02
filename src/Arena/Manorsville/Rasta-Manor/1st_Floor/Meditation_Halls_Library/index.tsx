/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/1st_Floor/Meditation_Halls_Library/index.tsx
 *
 * Finalized, Flattened Rasta-Manor Meditation Hall's Library Module.
 * Consolidates LibraryConstants, 2-D/3-D/Polygon/Pixelation architectural suites,
 * and full procedural library rendering powered cleanly by System/Building_Blocks/
 * and System/Items/Objects/:
 * - Flooring/Carpet: Sound-dampening emerald library carpet (`library_emerald_carpet`)
 * - Windows: Clerestory 10x10 windows positioned 10 ft high at 5-ft intervals
 * - Furniture: 8-ft varnished wooden bookshelves (`drawBookshelf3D`), Librarian desk
 * - Appliances: West printer/fax bank & multi-monitor gaming workstation (`drawLibraryWorkstationCluster`)
 * - Items/Objects/Rugs: Quiet Nook Meditation Prayer Rug (`drawMeditationPrayerRug3D`)
 * - Doors: South 8.5-ft Double Steel Librarian Door with protective grate & LED indicator
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { TILES } from '@/src/System/Building_Blocks/BlocksConstants';
import { type LightingCondition } from '@/src/System/Building_Blocks/Tiles';
import { drawArchitecturalCarpet3D } from '@/src/System/Building_Blocks/Flooring/Carpet';
import { drawFramedArchitecturalWindow } from '@/src/System/Building_Blocks/Windows';
import { drawCeilingLedFixtures } from '@/src/System/Building_Blocks/Lighting';
import { drawBookshelf3D, drawWritingDesk3D } from '@/src/System/Items/Objects/Furniture';
import { drawLibraryWorkstationCluster } from '@/src/System/Items/Objects/Appliances';
import { drawMeditationPrayerRug3D } from '@/src/System/Items/Objects/Rugs';
import { drawFloorTiling } from '@/src/System/Engine/Science/Graphical_Renderer/General';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export {
  LIBRARY_WIDTH,
  LIBRARY_HEIGHT,
  EAST_ARCH_X,
  EAST_ARCH_Y_MIN,
  EAST_ARCH_Y_MAX,
  EAST_ARCH_HEIGHT,
  WEST_ARCH_X,
  WEST_ARCH_Y_MIN,
  WEST_ARCH_Y_MAX,
  WEST_ARCH_HEIGHT,
  SHELF_HEIGHT,
  WINDOW_SIZE,
  WINDOW_INTERVAL,
  WINDOW_HEIGHT_OFFSET,
  LIBRARIAN_DOOR_X_MIN,
  LIBRARIAN_DOOR_X_MAX,
  LIBRARIAN_DOOR_HEIGHT,
  LIBRARIAN_DOOR_MAX_POODLE_HEIGHT,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/1st_Floor/Meditation_Halls_Library';

export const MeditationHallsLibrary3D = createScientificManor3DModule({
  id: 'MeditationHallLibrary',
  name: 'Meditation Hall Library 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 26,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#7a4e2b',
  floorSecondaryColor: '#5c391d',
  wallColorDay: '#efe5d6',
  wallColorNight: '#241e18',
  trimColor: '#c9a227',
  lighting: {
    ambientDay: '#faf3e6',
    ambientNight: '#1c1712',
    ceilingColorDay: '#e6d8c3',
    ceilingColorNight: '#17130f',
    lampCount: 5,
    lampColors: ['#ffe6a8'],
    skylightCount: 8,
  },
  features: [
    { wall: 'North', kind: 'furniture', label: 'Polished Wood Library Bookshelves & Clerestory Windows', primaryColor: '#6b3e26', accentColor: '#c9a227' },
    { wall: 'South', kind: 'double_door', label: 'Double Steel Librarian Door (8.5ft) with LED Indicator', primaryColor: '#94a3b8', accentColor: '#22c55e' },
    { wall: 'East', kind: 'archway', label: 'Meditation Hall Archway & Librarian Desk', primaryColor: '#c9a227' },
    { wall: 'West', kind: 'archway', label: 'Lobby Corridor Archway, Printers & Gaming Monitors', primaryColor: '#c9a227' },
  ],
});

export const MeditationHallsLibrary2D = createScientificManor2DModule(MeditationHallsLibrary3D.spec);
export const MeditationHallsLibraryPolygons = createScientificManorPolygonModule(MeditationHallsLibrary3D.spec);
export const MeditationHallsLibraryPixelations = createScientificManorPixelationModule(MeditationHallsLibrary3D.spec, 4);

export const MeditationHallsLibraryColorPalette = {
  woodWallDay: '#4a3222',
  woodWallNight: '#241a12',
  hardwoodDay: '#7a4e2b',
  emeraldCarpetDay: '#1F4E3D',
  goldTrim: '#c9a227',
  steelDoor: '#94a3b8',
} as const;

export const MeditationHallsLibraryAnimations = {
  name: 'Meditation Hall Library Finalized Module',
  MeditationHallsLibrary3D,
  MeditationHallsLibrary2D,
  MeditationHallsLibraryPolygons,
  MeditationHallsLibraryPixelations,
  MeditationHallsLibraryColorPalette,
} as const;

export function drawMeditationHallLibrary(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  const horizon = Math.floor(height * 0.5);
  const lighting: LightingCondition =
    state.lightingMode === 'Night' ? 'Night' : state.lightingMode === 'Evening' ? 'Evening' : 'Day';
  const isNight = lighting === 'Night';

  ctx.save();

  // Warm timber walls & ceiling beam trim
  ctx.fillStyle = isNight
    ? MeditationHallsLibraryColorPalette.woodWallNight
    : MeditationHallsLibraryColorPalette.woodWallDay;
  ctx.fillRect(0, 0, width, horizon);
  ctx.fillStyle = MeditationHallsLibraryColorPalette.goldTrim;
  ctx.fillRect(0, horizon - 4, width, 4);

  // Overhead warm library chandelier fixtures
  drawCeilingLedFixtures(ctx, width, horizon * 0.45, lighting, time / 1000, 5, '#c9a227');

  // Hardwood floor with central architectural sound-dampening emerald carpet runner
  const hardwood = TILES.find((t) => t.id === 'hardwood_plank') || TILES[0];
  drawFloorTiling(ctx, hardwood, width, height - horizon, -state.gridX * 0.4, -state.gridY * 0.4, 24);
  drawArchitecturalCarpet3D(ctx, width, height, horizon + (height - horizon) * 0.22, 'library_emerald_carpet', lighting);

  // 10x10 Clerestory Windows positioned at 10ft high separated by 5ft intervals
  const windowCount = 7;
  const winW = 46;
  const winH = 46;
  const winSpan = width * 0.72;
  const winStart = (width - winSpan) * 0.5;
  for (let i = 0; i < windowCount; i++) {
    const wx = winStart + i * (winSpan / windowCount);
    drawFramedArchitecturalWindow(ctx, wx, Math.max(24, horizon * 0.22), winW, winH, lighting, 2);
  }

  // Direction-aware architectural features
  if (state.direction === 'North' || state.direction === 'East') {
    // 8-foot high varnished wooden bookshelves (canonical Furniture)
    const shelfCount = 4;
    for (let s = 0; s < shelfCount; s++) {
      const bx = width * (0.18 + s * 0.21);
      drawBookshelf3D(ctx, bx, horizon + 12, 110, 128);
    }
  }

  if (state.direction === 'East') {
    // Long Librarian Writing Desk on East Wing
    drawWritingDesk3D(ctx, width * 0.82, height * 0.76, 150, 74);
  }

  if (state.direction === 'West') {
    // West Wall Printers, Fax & Multi-Monitor Gaming Workstations (canonical Appliances)
    drawLibraryWorkstationCluster(ctx, width * 0.14, horizon - 54, 130, 52, 'printers', time);
    drawLibraryWorkstationCluster(ctx, width * 0.68, horizon - 56, 150, 54, 'monitors', time);
  }

  if (state.direction === 'South') {
    // Special 8.5-ft Double Steel Librarian Door (protected by grate & green LED indicator)
    const doorW = 92;
    const doorH = 112;
    const doorX = width * 0.5 - doorW * 0.5;
    const doorY = horizon - doorH;
    ctx.fillStyle = isNight ? '#475569' : '#94a3b8';
    ctx.fillRect(doorX, doorY, doorW, doorH);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.strokeRect(doorX, doorY, doorW, doorH);
    ctx.beginPath();
    ctx.moveTo(doorX + doorW * 0.5, doorY);
    ctx.lineTo(doorX + doorW * 0.5, doorY + doorH);
    ctx.stroke();

    // Green status LED above door
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(width * 0.5, doorY - 12, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central quiet reading nook prayer rug (canonical Itemized Rug)
  drawMeditationPrayerRug3D(ctx, width * 0.5, height * 0.78, width * 0.12, height * 0.06);

  ctx.restore();
}
