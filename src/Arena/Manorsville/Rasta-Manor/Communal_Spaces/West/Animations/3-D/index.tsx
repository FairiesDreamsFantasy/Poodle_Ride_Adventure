/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * West Communal Space 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const WestCommunalSpace3D = createScientificManor3DModule({
  id: 'WestCommunalSpace',
  name: 'West Communal Space 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 28,
  floorPattern: 'stone_flagstone',
  floorPrimaryColor: '#cbc5ba',
  floorSecondaryColor: '#afa89c',
  wallColorDay: '#f2eee6',
  wallColorNight: '#1f232d',
  trimColor: '#c9a227',
  lighting: {
    ambientDay: '#f8f6f0',
    ambientNight: '#191d25',
    ceilingColorDay: '#e8e2d7',
    ceilingColorNight: '#151920',
    lampCount: 6,
    lampColors: ['#fff3c4'],
    skylightCount: 16,
  },
  features: [
    { wall: 'North', kind: 'furniture', label: 'Wood-Paneled Seating Alcoves', primaryColor: '#8d5524', accentColor: '#c9a227' },
    { wall: 'West', kind: 'window_row', label: 'West Manor Grounds Overlook', primaryColor: '#bae6fd', accentColor: '#c9a227', count: 4 },
  ],
});
