/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const RASTA_MANOR_2ND_FLOOR_3D_SPEC: Manor3DSpec = {
  id: 'RastaManor2ndFloor',
  name: 'Rasta-Manor 2nd Floor',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 28,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#9c6b3b',
  floorSecondaryColor: '#7a512a',
  wallColorDay: '#f5efe2',
  wallColorNight: '#24201b',
  trimColor: '#d4af37',
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#fdfaf2',
    ambientNight: '#1f1b16',
    ceilingColorDay: '#efe7d6',
    ceilingColorNight: '#1b1713',
    lampCount: 6,
    lampColors: ['#fff2c6'],
    skylightCount: 16,
  },
  features: [
    { wall: 'North', kind: 'window_row', label: 'Sunlit 2nd Floor Promenade Windows & NE Elevator Landing', primaryColor: '#a8dcff', accentColor: '#d4af37', count: 6 },
    { wall: 'South', kind: 'balcony_overlook', label: 'Grand 2nd Floor Garden Overlook Gallery', primaryColor: '#d4af37' },
    { wall: 'East', kind: 'pillar_row', label: 'East Suite Gallery Columns', primaryColor: '#efe6d5', accentColor: '#d4af37', count: 5 },
    { wall: 'West', kind: 'artwork', label: 'West Wing Framed Manor Heritage Painting', primaryColor: '#2b5f40', accentColor: '#d4af37' },
  ],
};

/**
 * RASTA-MANOR 2ND FLOOR RENDERER
 * Scientific 3-D perspective rendering of the 2nd Floor hardwood galleries,
 * sunlit Manorsville windows, brass sconces, and Northeast elevator promenade.
 */
export function drawRastaManor2ndFloor(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
) {
  renderManor3DScene(ctx, width, height, state, time, RASTA_MANOR_2ND_FLOOR_3D_SPEC);
}
