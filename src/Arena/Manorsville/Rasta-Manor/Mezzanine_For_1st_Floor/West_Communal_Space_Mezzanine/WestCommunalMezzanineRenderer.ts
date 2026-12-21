/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const WEST_COMMUNAL_MEZZANINE_3D_SPEC: Manor3DSpec = {
  id: 'WestCommunalSpaceMezzanine',
  name: 'West Communal Space Mezzanine',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 20,
  floorPattern: 'stone_flagstone',
  floorPrimaryColor: '#c4bfb6',
  floorSecondaryColor: '#a6a095',
  wallColorDay: '#e9e4da',
  wallColorNight: '#202531',
  trimColor: '#c9a227',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#f7f5f0',
    ambientNight: '#1c212d',
    ceilingColorDay: '#e3ded4',
    ceilingColorNight: '#1a1f2a',
    lampCount: 4,
    lampColors: ['#fff4c4'],
    skylightCount: 16,
  },
  features: [
    { wall: 'South', kind: 'balcony_overlook', label: 'West Communal Space Balcony', primaryColor: '#c9a227' },
    { wall: 'West', kind: 'window_row', label: 'West Grounds Panoramic Windows', primaryColor: '#b3e0ff', accentColor: '#c9a227', count: 5 },
    { wall: 'East', kind: 'archway', label: 'Grand Playground Mezzanine Archway', primaryColor: '#c9a227' },
    { wall: 'North', kind: 'pillar_row', label: 'Stone Mezzanine Pillars', primaryColor: '#d9d4cb', accentColor: '#c9a227', count: 4 },
  ],
};

export function drawWestCommunalMezzanine(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: any,
  time: number
) {
  renderManor3DScene(ctx, width, height, state, time, WEST_COMMUNAL_MEZZANINE_3D_SPEC);
}
