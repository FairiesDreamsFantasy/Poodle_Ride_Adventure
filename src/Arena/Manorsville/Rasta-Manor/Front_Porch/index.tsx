/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Front_Porch/index.tsx
 *
 * Finalized, Flattened Rasta-Manor Front Porch Module (Canonical Location).
 * Consolidates Front Porch dimensions, descriptions, 2-D/3-D/Polygon/Pixelation suites,
 * pink-and-white ceramic tiling, 75 skylights, 3 circular LED lamps, neighboring estates,
 * perimeter railings, and procedural ambient breeze into one canonical module.
 *
 * Powered by System/Building_Blocks/:
 * - Tiles (`ceramic_tile_pink`, `ceramic_tile_white` via BuildingBlockTileAI)
 * - Lighting (`drawCeilingLedFixtures`)
 * - Skylights (`draw2DSkylightGuides`)
 * - Walls_and_Barriers (`drawBrassRailingSegment`)
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import {
  BuildingBlockTileAI,
  type LightingCondition,
} from '@/src/System/Building_Blocks/Tiles';
import { drawCeilingLedFixtures } from '@/src/System/Building_Blocks/Lighting';
import { drawBrassRailingSegment } from '@/src/System/Building_Blocks/Walls_and_Barriers';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const FRONT_PORCH_DIMENSIONS = {
  width: 8000,
  depth: 250,
  ceilingHeightFeet: 22,
  miniWidth: 175,
  miniDepth: 62.5,
} as const;

// Preserved legacy alias
export const PORCH_DIMENSIONS = {
  width: 25,
  depth: 15,
} as const;

export const FRONT_PORCH_CONFIG = {
  name: 'Front Porch',
  description: 'The elegant entrance to Rasta-Manor.',
} as const;

export const FRONT_PORCH_3D_SPEC: Manor3DSpec = {
  id: 'FrontPorch',
  name: 'Rasta-Manor Front Porch',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 22,
  floorPattern: 'checkered_pink_white',
  floorPrimaryColor: BuildingBlockTileAI.resolveTileColor('ceramic_tile_pink', 'Day'),
  floorSecondaryColor: BuildingBlockTileAI.resolveTileColor('ceramic_tile_white', 'Day'),
  wallColorDay: '#87ceeb',
  wallColorNight: '#12182b',
  trimColor: '#d4af37',
  isOutdoor: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#f8fafc',
    ambientNight: '#1a2238',
    ceilingColorDay: '#f5f5f5',
    ceilingColorNight: '#1c2438',
    lampCount: 3,
    lampColors: ['#fffde7', '#ffffff', '#fffde7'],
    skylightCount: 75,
  },
  features: [
    {
      wall: 'South',
      kind: 'double_door',
      label: 'High Blue Double Doors to Floor Foyer',
      primaryColor: '#1e40af',
      accentColor: '#d4af37',
    },
    {
      wall: 'North',
      kind: 'pillar_row',
      label: 'Front Porch Columns facing Red Brick Sidewalk',
      primaryColor: '#f8fafc',
      accentColor: '#d4af37',
      count: 6,
    },
    {
      wall: 'East',
      kind: 'pillar_row',
      label: 'East Porch Columns overlooking East Manor Path',
      primaryColor: '#f8fafc',
      accentColor: '#d4af37',
      count: 4,
    },
    {
      wall: 'West',
      kind: 'pillar_row',
      label: 'West Porch Columns overlooking West Manor Path',
      primaryColor: '#f8fafc',
      accentColor: '#d4af37',
      count: 4,
    },
  ],
};

export const Porch3D = createScientificManor3DModule(FRONT_PORCH_3D_SPEC);
export const FrontPorch3D = Porch3D;
export const Porch2D = createScientificManor2DModule(FRONT_PORCH_3D_SPEC);
export const PorchPolygons = createScientificManorPolygonModule(FRONT_PORCH_3D_SPEC);
export const PorchPixelations = createScientificManorPixelationModule(FRONT_PORCH_3D_SPEC, 4);

export const FrontPorchColorPalette = {
  floorPinkDay: BuildingBlockTileAI.resolveTileColor('ceramic_tile_pink', 'Day'),
  floorWhiteDay: BuildingBlockTileAI.resolveTileColor('ceramic_tile_white', 'Day'),
  skyDay: '#87ceeb',
  skyNight: '#12182b',
  brassTrim: '#d4af37',
} as const;

export const FrontPorchAnimations = {
  name: 'Front Porch Finalized Module',
  Porch3D,
  Porch2D,
  PorchPolygons,
  PorchPixelations,
  FrontPorchColorPalette,
} as const;

/**
 * FRONT PORCH RENDERER
 * Renders Rasta-Manor's pink-and-white checkered ceramic tile Front Porch,
 * solid overhang with 3 circular LED lamps & 75 skylights, South high blue double doors,
 * porch railings, and neighboring East/West estates.
 */
export function drawFrontPorch(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  renderManor3DScene(ctx, width, height, state, time, FRONT_PORCH_3D_SPEC);

  const horizon = Math.floor(height * 0.52);
  const lighting: LightingCondition =
    state.lightingMode === 'Night' ? 'Night' : state.lightingMode === 'Evening' ? 'Evening' : 'Day';
  const isNight = lighting === 'Night';

  ctx.save();
  // Neighboring West estate house (when facing West)
  if (state.direction === 'West') {
    ctx.fillStyle = isNight ? '#334155' : '#cbd5e1';
    ctx.fillRect(width * 0.28, horizon - 115, width * 0.44, 115);
    ctx.fillStyle = isNight ? '#1e293b' : '#475569';
    ctx.beginPath();
    ctx.moveTo(width * 0.25, horizon - 115);
    ctx.lineTo(width * 0.5, horizon - 168);
    ctx.lineTo(width * 0.75, horizon - 115);
    ctx.closePath();
    ctx.fill();
  }

  // Neighboring East estate & white doghouse with brown roof (when facing East)
  if (state.direction === 'East') {
    ctx.fillStyle = isNight ? '#3b2f2f' : '#8b5a2b';
    ctx.fillRect(width * 0.36, horizon - 88, width * 0.28, 88);
    ctx.fillStyle = isNight ? '#cbd5e1' : '#ffffff';
    ctx.fillRect(width * 0.56, horizon - 32, 34, 32);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.moveTo(width * 0.54, horizon - 32);
    ctx.lineTo(width * 0.56 + 17, horizon - 50);
    ctx.lineTo(width * 0.56 + 38, horizon - 32);
    ctx.closePath();
    ctx.fill();
  }

  // Overhang circular LED lamps (canonical Building Blocks Lighting)
  drawCeilingLedFixtures(ctx, width, horizon * 0.55, lighting, time / 1000, 3, '#d4af37');

  // Front Porch perimeter railing when facing North, East, or West (canonical Barriers)
  if (state.direction === 'North' || state.direction === 'East' || state.direction === 'West') {
    const railY = horizon + 12;
    const railColor = isNight ? '#cbd5e1' : '#ffffff';
    if (state.direction === 'North') {
      drawBrassRailingSegment(ctx, 0, width * 0.38, railY, 10, 28, railColor);
      drawBrassRailingSegment(ctx, width * 0.62, width, railY, 10, 28, railColor);
    } else {
      drawBrassRailingSegment(ctx, 0, width, railY, 10, 28, railColor);
    }
  }
  ctx.restore();
}

/**
 * FRONT PORCH AMBIENT SOUND SYNTHESIS
 * Synthesizes a subtle, non-intrusive open-air porch breeze using filtered pink noise.
 */
export function playPorchAmbient(ctx: AudioContext): void {
  try {
    const duration = 0.6;
    const { buffer, offset } = getPooledNoiseSlice(ctx, duration);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.015 * 0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001 * 0.04, ctx.currentTime + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(ctx.currentTime, offset, duration);
  } catch {
    // AudioContext may be suspended prior to user gesture
  }
}
