/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const GRAND_BALLROOMS_MEZZANINE_3D_SPEC: Manor3DSpec = {
  id: 'GrandBallroomsMezzanine',
  name: 'Grand Ballroom Mezzanine',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 24,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#9c6631',
  floorSecondaryColor: '#7b4d22',
  wallColorDay: '#f7efd8',
  wallColorNight: '#2c2319',
  trimColor: '#e5b82e',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#fffdf2',
    ambientNight: '#281e12',
    ceilingColorDay: '#f2e8cc',
    ceilingColorNight: '#211910',
    lampCount: 7,
    lampColors: ['#fff4b8', '#ffffff'],
    skylightCount: 12,
  },
  features: [
    { wall: 'South', kind: 'balcony_overlook', label: 'Grand Ballroom Dance Floor Overlook', primaryColor: '#e5b82e' },
    { wall: 'North', kind: 'pillar_row', label: 'Gilded Ballroom Columns', primaryColor: '#f5eccd', accentColor: '#e5b82e', count: 6 },
    { wall: 'East', kind: 'window_row', label: 'Velvet-Draped Arched Windows', primaryColor: '#b8e2ff', accentColor: '#e5b82e', count: 4 },
    { wall: 'West', kind: 'archway', label: 'Central Mezzanine Hub Archway', primaryColor: '#e5b82e' },
  ],
};

export function drawGrandBallroomsMezzanine(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: any,
  time: number
) {
  renderManor3DScene(ctx, width, height, state, time, GRAND_BALLROOMS_MEZZANINE_3D_SPEC);
}
