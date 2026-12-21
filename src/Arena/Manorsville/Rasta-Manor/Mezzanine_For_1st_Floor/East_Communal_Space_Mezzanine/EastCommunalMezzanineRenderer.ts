/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const EAST_COMMUNAL_MEZZANINE_3D_SPEC: Manor3DSpec = {
  id: 'EastCommunalSpaceMezzanine',
  name: 'East Communal Space Mezzanine',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 20,
  floorPattern: 'stone_flagstone',
  floorPrimaryColor: '#c7c2b8',
  floorSecondaryColor: '#aba599',
  wallColorDay: '#ece8df',
  wallColorNight: '#212630',
  trimColor: '#c9a227',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#f8fafc',
    ambientNight: '#1d2230',
    ceilingColorDay: '#e6e2d8',
    ceilingColorNight: '#1b202b',
    lampCount: 4,
    lampColors: ['#fff5cc'],
    skylightCount: 16,
  },
  features: [
    { wall: 'South', kind: 'balcony_overlook', label: 'East Communal Space Balcony', primaryColor: '#c9a227' },
    { wall: 'East', kind: 'window_row', label: 'East Manorsville Clerestory Windows', primaryColor: '#b3e0ff', accentColor: '#c9a227', count: 5 },
    { wall: 'North', kind: 'pillar_row', label: 'Stone Mezzanine Pillars', primaryColor: '#d9d5cc', accentColor: '#c9a227', count: 4 },
    { wall: 'West', kind: 'archway', label: 'Central Mezzanine Passage', primaryColor: '#c9a227' },
  ],
};

export function drawEastCommunalMezzanine(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: any,
  time: number
) {
  renderManor3DScene(ctx, width, height, state, time, EAST_COMMUNAL_MEZZANINE_3D_SPEC);
}
