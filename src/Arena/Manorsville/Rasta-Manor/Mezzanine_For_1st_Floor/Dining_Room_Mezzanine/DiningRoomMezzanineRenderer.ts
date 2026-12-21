/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const DINING_ROOM_MEZZANINE_3D_SPEC: Manor3DSpec = {
  id: 'DiningRoomMezzanine',
  name: 'Dining Room Mezzanine',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 20,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#8d5524',
  floorSecondaryColor: '#6f421b',
  wallColorDay: '#f3e5d0',
  wallColorNight: '#2b221a',
  trimColor: '#d4af37',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#fff8eb',
    ambientNight: '#261d14',
    ceilingColorDay: '#ece0cc',
    ceilingColorNight: '#221a12',
    lampCount: 5,
    lampColors: ['#ffe9a8'],
    skylightCount: 8,
  },
  features: [
    { wall: 'South', kind: 'balcony_overlook', label: 'Grand Dining Room Overlook', primaryColor: '#d4af37' },
    { wall: 'North', kind: 'window_row', label: 'Mezzanine Arched Windows', primaryColor: '#a8dcff', accentColor: '#d4af37', count: 4 },
    { wall: 'East', kind: 'pillar_row', label: 'Carved Mezzanine Columns', primaryColor: '#e8dcc8', accentColor: '#d4af37', count: 4 },
    { wall: 'West', kind: 'archway', label: 'West Gallery Archway', primaryColor: '#d4af37' },
  ],
};

export function drawDiningRoomMezzanine(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: any,
  time: number
) {
  renderManor3DScene(ctx, width, height, state, time, DINING_ROOM_MEZZANINE_3D_SPEC);
}
