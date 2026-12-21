/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const MEDITATION_HALLS_MEZZANINE_3D_SPEC: Manor3DSpec = {
  id: 'MeditationHallsMezzanine',
  name: 'Meditation Hall Mezzanine',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 22,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#7a5230',
  floorSecondaryColor: '#5c3c21',
  wallColorDay: '#e9e4f5',
  wallColorNight: '#1d1a2e',
  trimColor: '#d4af37',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#f3f0fa',
    ambientNight: '#191628',
    ceilingColorDay: '#ded7f0',
    ceilingColorNight: '#161324',
    lampCount: 5,
    lampColors: ['#ffe6b3', '#e0d4ff'],
    skylightCount: 16,
  },
  features: [
    { wall: 'South', kind: 'balcony_overlook', label: 'Meditation Hall & Rainbow Glass Doors Overlook', primaryColor: '#d4af37' },
    { wall: 'North', kind: 'artwork', label: 'Tranquil Meditation Tapestry', primaryColor: '#4f46e5', accentColor: '#d4af37' },
    { wall: 'West', kind: 'archway', label: 'Southwest Mezzanine Stairway Passage', primaryColor: '#d4af37' },
    { wall: 'East', kind: 'pillar_row', label: 'Warm Timber Gallery Columns', primaryColor: '#8d623b', accentColor: '#d4af37', count: 4 },
  ],
};

export function drawMeditationHallsMezzanine(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: any,
  time: number
) {
  renderManor3DScene(ctx, width, height, state, time, MEDITATION_HALLS_MEZZANINE_3D_SPEC);
}
