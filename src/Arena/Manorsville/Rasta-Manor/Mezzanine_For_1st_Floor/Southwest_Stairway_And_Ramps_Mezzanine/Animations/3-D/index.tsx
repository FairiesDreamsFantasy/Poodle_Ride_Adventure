/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Southwest Stairway and Ramps Mezzanine 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const SouthwestStairwayAndRampsMezzanine3D = createScientificManor3DModule({
  id: 'SouthwestMezzanineStairwayAndRamps',
  name: 'Southwest Stairway and Ramps Mezzanine 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 22,
  floorPattern: 'carpet_plush',
  floorPrimaryColor: '#3f5168',
  floorSecondaryColor: '#2d3b4d',
  wallColorDay: '#ede8de',
  wallColorNight: '#1d222e',
  trimColor: '#d4af37',
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#f7f4ec',
    ambientNight: '#181c26',
    ceilingColorDay: '#e5dfd3',
    ceilingColorNight: '#151922',
    lampCount: 4,
    lampColors: ['#fff4cc'],
    skylightCount: 8,
  },
  features: [
    { wall: 'North', kind: 'double_door', label: 'Northeast Steel Mezzanine Elevator Doors', primaryColor: '#94a3b8', accentColor: '#d4af37' },
    { wall: 'South', kind: 'window_row', label: 'Tall Manor Grounds Overlook Windows', primaryColor: '#bae6fd', accentColor: '#d4af37', count: 4 },
  ],
});
