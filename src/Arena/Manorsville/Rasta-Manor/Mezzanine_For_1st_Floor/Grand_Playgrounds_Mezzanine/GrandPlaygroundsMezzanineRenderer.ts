/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  renderManor3DScene,
  type Manor3DSpec,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const GRAND_PLAYGROUNDS_MEZZANINE_3D_SPEC: Manor3DSpec = {
  id: 'GrandPlaygroundsMezzanine',
  name: 'Grand Playground Mezzanine',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 22,
  floorPattern: 'ceramic_white',
  floorPrimaryColor: '#f4f7f5',
  floorSecondaryColor: '#e1ede6',
  wallColorDay: '#e8f5ec',
  wallColorNight: '#17261f',
  trimColor: '#2e8b57',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#f2fcf5',
    ambientNight: '#14241c',
    ceilingColorDay: '#e2f2e7',
    ceilingColorNight: '#121f19',
    lampCount: 6,
    lampColors: ['#ffffff', '#e0ffe8'],
    skylightCount: 24,
  },
  features: [
    { wall: 'South', kind: 'balcony_overlook', label: 'Grand Indoor Playground Overlook', primaryColor: '#d4af37' },
    { wall: 'East', kind: 'archway', label: 'Sky Foyer Connecting Archway', primaryColor: '#2e8b57' },
    { wall: 'North', kind: 'window_row', label: 'Skylight Clerestory Windows', primaryColor: '#bce6ff', accentColor: '#2e8b57', count: 5 },
    { wall: 'West', kind: 'pillar_row', label: 'Perimeter Support Columns', primaryColor: '#f8fafc', accentColor: '#d4af37', count: 4 },
  ],
};

export function drawGrandPlaygroundsMezzanine(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: any,
  time: number
) {
  renderManor3DScene(ctx, width, height, state, time, GRAND_PLAYGROUNDS_MEZZANINE_3D_SPEC);
}
