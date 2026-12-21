/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const RASTA_MANOR_3RD_FLOOR_3D_SPEC: Manor3DSpec = {
  id: 'RastaManor3rdFloor',
  name: 'Rasta-Manor 3rd Floor',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 32,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#8c5a32',
  floorSecondaryColor: '#6d4424',
  wallColorDay: '#f3e8d8',
  wallColorNight: '#1e1b24',
  trimColor: '#c9a227',
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#fcf7ee',
    ambientNight: '#1a1720',
    ceilingColorDay: '#d9c2a3',
    ceilingColorNight: '#231b16',
    lampCount: 5,
    lampColors: ['#ffebb3'],
    skylightCount: 32,
  },
  features: [
    { wall: 'North', kind: 'window_row', label: 'High Dormer Windows overlooking Manorsville', primaryColor: '#bce6ff', accentColor: '#c9a227', count: 5 },
    { wall: 'South', kind: 'window_row', label: 'Sunlit 3rd Floor Garden Overlook Windows', primaryColor: '#bce6ff', accentColor: '#c9a227', count: 5 },
    { wall: 'East', kind: 'pillar_row', label: 'Vaulted Cedar Gallery Beams', primaryColor: '#a67449', accentColor: '#c9a227', count: 4 },
    { wall: 'West', kind: 'pillar_row', label: 'Dormer Alcove Cedar Columns', primaryColor: '#a67449', accentColor: '#c9a227', count: 4 },
  ],
};

/**
 * RASTA-MANOR 3RD FLOOR RENDERER
 * Scientific 3-D perspective rendering of the 3rd Floor loft galleries,
 * vaulted cedar beams, high dormer windows, and overhead skylights.
 */
export function drawRastaManor3rdFloor(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
) {
  renderManor3DScene(ctx, width, height, state, time, RASTA_MANOR_3RD_FLOOR_3D_SPEC);
}
