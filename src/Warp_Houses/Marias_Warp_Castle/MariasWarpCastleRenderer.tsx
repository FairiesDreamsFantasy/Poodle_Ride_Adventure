/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const MARIAS_WARP_CASTLE_3D_SPEC: Manor3DSpec = {
  id: 'MariasWarpCastle',
  name: "Maria's Warp Castle",
  manor: "Maria's Warp Castle",
  ceilingHeightFeet: 38,
  floorPattern: 'stone_flagstone',
  floorPrimaryColor: '#8f96a3',
  floorSecondaryColor: '#6f7685',
  wallColorDay: '#b4bac7',
  wallColorNight: '#1f2430',
  trimColor: '#d4af37',
  lighting: {
    ambientDay: '#d9dde6',
    ambientNight: '#181c26',
    ceilingColorDay: '#9ea5b3',
    ceilingColorNight: '#151924',
    lampCount: 6,
    lampColors: ['#ffdf80', '#ffffff'],
    skylightCount: 12,
  },
  features: [
    {
      wall: 'North',
      kind: 'artwork',
      label: "Large Warp Picture of Allison's Manor",
      primaryColor: '#2563eb',
      accentColor: '#d4af37',
    },
    {
      wall: 'South',
      kind: 'double_door',
      label: "Regal Castle Entrance Doors",
      primaryColor: '#5c3a21',
      accentColor: '#d4af37',
    },
    {
      wall: 'East',
      kind: 'pillar_row',
      label: 'Castle Stone Tower Columns',
      primaryColor: '#9ca3af',
      accentColor: '#d4af37',
      count: 4,
    },
    {
      wall: 'West',
      kind: 'pillar_row',
      label: 'Castle Stone Tower Columns',
      primaryColor: '#9ca3af',
      accentColor: '#d4af37',
      count: 4,
    },
  ],
};

/**
 * MARIA'S WARP CASTLE RENDERER
 * Scientific 3-D perspective rendering of Maria's regal stone castle hall
 * with arched sconces and the North Allison's Manor warp picture.
 */
export function drawMariasWarpCastle(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
) {
  renderManor3DScene(ctx, width, height, state, time, MARIAS_WARP_CASTLE_3D_SPEC);
}
