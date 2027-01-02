/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/1st_Floor/The_Grand_Playground/index.tsx
 *
 * Finalized, Flattened Rasta-Manor The Grand Playground Module.
 * Refactored cleanly to use canonical System/Building_Blocks/:
 * - Flooring/Rugs: Architectural Green Floral Rug (`drawArchitecturalFloralRug('playground_floral_rug_green')`)
 * - Walls_and_Barriers: 10ft Brass Barrier Fence (`drawBrassRailingSegment`)
 * - Keeps white ceramic tile perimeter border, blue rainbow-star sky walls, lime green
 *   horizon, 5ft gold/red/green spiral pillars (100ft spacing), 50ft walkway, and the
 *   East-wall 45-degree Tarcist Sky Ramp connecting up to Grand Playgrounds Mezzanine.
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { type LightingCondition } from '@/src/System/Building_Blocks/Tiles';
import { drawArchitecturalFloralRug } from '@/src/System/Building_Blocks/Flooring/Rugs';
import { drawBrassRailingSegment } from '@/src/System/Building_Blocks/Walls_and_Barriers';
import {
  createSeededPRNG,
  getCachedLocalLinearGradient,
} from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

const PLAYGROUND_STAR_COLORS = ['#ff0000', '#ffa500', '#ffff00', '#008000', '#0000ff', '#4b0082', '#ee82ee'];
const PLAYGROUND_STAR_PRNG = createSeededPRNG(0x504c4159);
const PLAYGROUND_STARS = Array.from({ length: 50 }, () => ({
  u: PLAYGROUND_STAR_PRNG(),
  v: PLAYGROUND_STAR_PRNG(),
  color: PLAYGROUND_STAR_COLORS[Math.floor(PLAYGROUND_STAR_PRNG() * PLAYGROUND_STAR_COLORS.length)],
}));

export const TheGrandPlayground3D = createScientificManor3DModule({
  id: 'TheGrandPlayground',
  name: 'The Grand Playground 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 42,
  floorPattern: 'ceramic_white',
  floorPrimaryColor: '#228B22',
  floorSecondaryColor: '#ffffff',
  wallColorDay: '#87CEEB',
  wallColorNight: '#13263d',
  trimColor: '#d4af37',
  hasBrassRailing: true,
  hasGlassBarrier: true,
  lighting: {
    ambientDay: '#f0fdf4',
    ambientNight: '#102119',
    ceilingColorDay: '#d1fae5',
    ceilingColorNight: '#0d1b14',
    lampCount: 8,
    lampColors: ['#ffffff', '#fef08a'],
    skylightCount: 40,
  },
  features: [
    { wall: 'Center', kind: 'furniture', label: 'Built-In Architectural Green Floral Play Rug (20ft Tile Border)', primaryColor: '#228B22', accentColor: '#d4af37' },
    { wall: 'East', kind: 'archway', label: 'Floor Foyer Archway & 45-Degree Tarcist Sky Ramp', primaryColor: '#d4af37', accentColor: '#FF1493' },
    { wall: 'South', kind: 'archway', label: 'West Grand Arcade Archway', primaryColor: '#22c55e' },
    { wall: 'West', kind: 'double_door', label: 'Communal Store Glass Sliding Doors', primaryColor: '#bae6fd', accentColor: '#d4af37' },
  ],
});

export const TheGrandPlayground2D = createScientificManor2DModule(TheGrandPlayground3D.spec);
export const TheGrandPlaygroundPolygons = createScientificManorPolygonModule(TheGrandPlayground3D.spec);
export const TheGrandPlaygroundPixelations = createScientificManorPixelationModule(TheGrandPlayground3D.spec, 4);

export const TheGrandPlaygroundAnimations = {
  name: 'The Grand Playground Finalized Module',
  TheGrandPlayground3D,
  TheGrandPlayground2D,
  TheGrandPlaygroundPolygons,
  TheGrandPlaygroundPixelations,
} as const;

function drawTarcistPlaygroundRamp(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizon: number,
  state: GameState
): void {
  const isWarpZone = state.gridX >= 1900;
  if (!isWarpZone) return;

  const rampW = width * 0.15;
  const rampX = width - rampW;

  ctx.save();

  // 45-degree angle ramp visual
  ctx.fillStyle = '#444444';
  ctx.beginPath();
  if (state.level === 'Floor') {
    ctx.moveTo(rampX, height);
    ctx.lineTo(width, height - 200);
    ctx.lineTo(width, height);
  } else {
    ctx.moveTo(rampX, horizon + 100);
    ctx.lineTo(width, horizon);
    ctx.lineTo(width, horizon + 200);
  }
  ctx.closePath();
  ctx.fill();

  // Glass barrier on the left
  ctx.strokeStyle = 'rgba(173, 216, 230, 0.7)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(rampX - 5, height);
  ctx.lineTo(rampX - 5, horizon);
  ctx.stroke();

  // 2nd Floor / Mezzanine Archway Portal (Sky level North end)
  if (state.level === 'Sky' && state.gridY <= 1400) {
    const archW = 150;
    const archH = 200;
    const archX = width * 0.7;
    const archY = horizon - archH - 20;

    ctx.save();
    ctx.translate(archX, archY);
    ctx.fillStyle = getCachedLocalLinearGradient(
      ctx,
      `playground_arch|${archH}`,
      0,
      0,
      0,
      archH,
      [
        [0, '#4B0082'],
        [1, '#FFC0CB'],
      ]
    );
    ctx.fillRect(0, 0, archW, archH);
    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 105, 180, 0.35)';
    ctx.lineWidth = 10;
    ctx.strokeRect(archX, archY, archW, archH);
    ctx.strokeStyle = '#FF1493';
    ctx.lineWidth = 4;
    ctx.strokeRect(archX, archY, archW, archH);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(archX + 10 + i * 25, archY + archH - 40, 15, 40);
    }
  }

  ctx.restore();
}

export function drawGrandPlayground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  const horizon = height / 2;
  const currentDims = PlaceResolverGeneralEngine.getDimensions('TheGrandPlayground');
  const roomW = currentDims.width || 2000;
  const lighting: LightingCondition =
    state.lightingMode === 'Night' ? 'Night' : state.lightingMode === 'Evening' ? 'Evening' : 'Day';

  ctx.save();

  // Floor (White ceramic tile border + batched grid)
  ctx.fillStyle = lighting === 'Night' ? '#cbd5e1' : '#ffffff';
  ctx.fillRect(0, horizon, width, height - horizon);

  ctx.strokeStyle = '#e0e0e0';
  ctx.lineWidth = 1;
  const tileSize = 40;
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

  // Built-in Architectural Green Floral Rug leaving 20ft tile border (canonical Building Block)
  const borderWidth = (20 / roomW) * width;
  drawArchitecturalFloralRug(
    ctx,
    borderWidth,
    horizon + borderWidth,
    width - 2 * borderWidth,
    height - horizon - 2 * borderWidth,
    'playground_floral_rug_green',
    lighting,
    150
  );

  // Sky Walls with Deterministic Rainbow Stars & Lime Green Horizon
  ctx.fillStyle = getCachedLocalLinearGradient(
    ctx,
    `playground_sky|${Math.round(horizon)}|${lighting}`,
    0,
    0,
    0,
    horizon,
    lighting === 'Night'
      ? [
          [0, '#0f1e36'],
          [1, '#1e3a5f'],
        ]
      : [
          [0, '#87CEEB'],
          [1, '#E0F6FF'],
        ]
  );
  ctx.fillRect(0, 0, width, horizon);

  for (let i = 0; i < PLAYGROUND_STARS.length; i++) {
    const star = PLAYGROUND_STARS[i];
    ctx.fillStyle = star.color;
    ctx.beginPath();
    ctx.arc(star.u * width, star.v * horizon, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = lighting === 'Night' ? '#166534' : '#32CD32';
  ctx.fillRect(0, horizon - 20, width, 20);

  // Pillars (5ft thick, 100ft apart, spiral gold/red/green)
  const pillarWidth = (5 / roomW) * width;
  const pillarSpacing = (100 / roomW) * width;
  for (let x = 0; x < width; x += pillarSpacing) {
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(x, 0, pillarWidth, height);

    for (let y = 0; y < height; y += 20) {
      const offset = (y + time / 10) % 60;
      if (offset < 20) ctx.fillStyle = '#d4af37';
      else if (offset < 40) ctx.fillStyle = '#ff0000';
      else ctx.fillStyle = '#008000';
      ctx.fillRect(x, y, pillarWidth, 10);
    }
  }

  // 50ft Perimeter Walkway & 10ft Brass Barrier Fence (canonical Walls_and_Barriers)
  const walkwayWidth = (50 / roomW) * width;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
  ctx.fillRect(0, height - walkwayWidth, width, walkwayWidth);
  drawBrassRailingSegment(ctx, 0, width, height - walkwayWidth - 10, 10, 30, '#d4af37');

  // East Wall Tarcist Ramp & Sky Level Mezzanine Portal
  drawTarcistPlaygroundRamp(ctx, width, height, horizon, state);

  ctx.restore();
}
