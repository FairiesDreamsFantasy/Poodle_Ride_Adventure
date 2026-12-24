/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export const FRONT_PORCH_3D_SPEC: Manor3DSpec = {
  id: 'FrontPorch',
  name: 'Rasta-Manor Front Porch',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 22,
  floorPattern: 'checkered_pink_white',
  floorPrimaryColor: '#ffd1e3',
  floorSecondaryColor: '#ffffff',
  wallColorDay: '#87ceeb',
  wallColorNight: '#12182b',
  trimColor: '#d4af37',
  isOutdoor: true,
  hasBrassRailing: false,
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
) {
  renderManor3DScene(ctx, width, height, state, time, FRONT_PORCH_3D_SPEC);

  const horizon = Math.floor(height * 0.52);
  const isNight = state.lightingMode === 'Night';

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
    // White doghouse with brown roof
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

  // Front Porch perimeter railing when facing North, East, or West
  if (state.direction === 'North' || state.direction === 'East' || state.direction === 'West') {
    const railY = horizon + 12;
    ctx.strokeStyle = isNight ? '#cbd5e1' : '#ffffff';
    ctx.lineWidth = 4;
    if (state.direction === 'North') {
      // Leave central opening for the walk onto the red brick sidewalk
      ctx.beginPath();
      ctx.moveTo(0, railY);
      ctx.lineTo(width * 0.38, railY);
      ctx.moveTo(width * 0.62, railY);
      ctx.lineTo(width, railY);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, railY);
      ctx.lineTo(width, railY);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * FRONT PORCH AMBIENT SOUND SYNTHESIS
 * Synthesizes a subtle, non-intrusive open-air porch breeze using filtered pink noise.
 */
export function playPorchAmbient(ctx: AudioContext) {
  try {
    const duration = 0.6;
    const { buffer, offset } = getPooledNoiseSlice(ctx, duration);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = ctx.createGain();
    // Preserves identical 0.04 * 0.015 amplitude envelope without allocating a fresh PCM buffer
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
