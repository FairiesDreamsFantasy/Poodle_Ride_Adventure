/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Grand Ballroom 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const GrandBallroom3D = createScientificManor3DModule({
  id: 'GrandBallroom',
  name: 'Grand Ballroom 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 42,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#9c6631',
  floorSecondaryColor: '#7b4d22',
  wallColorDay: '#fbf3df',
  wallColorNight: '#2b2217',
  trimColor: '#e5b82e',
  lighting: {
    ambientDay: '#fffdf2',
    ambientNight: '#241b11',
    ceilingColorDay: '#f4e9cc',
    ceilingColorNight: '#1e160d',
    lampCount: 9,
    lampColors: ['#fff5bd', '#ffffff'],
    skylightCount: 16,
  },
  features: [
    { wall: 'North', kind: 'pillar_row', label: 'Gilded Ceremonial Columns', primaryColor: '#f6edce', accentColor: '#e5b82e', count: 6 },
    { wall: 'East', kind: 'window_row', label: 'Soaring Ballroom Windows', primaryColor: '#bae6fd', accentColor: '#e5b82e', count: 5 },
  ],
});
