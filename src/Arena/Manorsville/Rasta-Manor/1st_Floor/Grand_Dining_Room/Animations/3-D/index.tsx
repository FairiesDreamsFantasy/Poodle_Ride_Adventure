/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Grand Dining Room 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const GrandDiningRoom3D = createScientificManor3DModule({
  id: 'GrandDiningRoom',
  name: 'Grand Dining Room 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 32,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#8d5524',
  floorSecondaryColor: '#6b3e18',
  wallColorDay: '#f5e8d3',
  wallColorNight: '#282018',
  trimColor: '#d4af37',
  lighting: {
    ambientDay: '#fff8ec',
    ambientNight: '#221a13',
    ceilingColorDay: '#ede0c8',
    ceilingColorNight: '#1c150f',
    lampCount: 7,
    lampColors: ['#ffebaa'],
    skylightCount: 8,
  },
  features: [
    { wall: 'Center', kind: 'furniture', label: 'Ceremonial Banquet Table', primaryColor: '#5c3317', accentColor: '#d4af37' },
    { wall: 'East', kind: 'window_row', label: 'Draped Dining Windows', primaryColor: '#bae6fd', accentColor: '#d4af37', count: 5 },
  ],
});
