/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * East Communal Space 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const EastCommunalSpace3D = createScientificManor3DModule({
  id: 'EastCommunalSpace',
  name: 'East Communal Space 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 28,
  floorPattern: 'stone_flagstone',
  floorPrimaryColor: '#cfc9be',
  floorSecondaryColor: '#b3aca0',
  wallColorDay: '#f5f2eb',
  wallColorNight: '#20242e',
  trimColor: '#c9a227',
  lighting: {
    ambientDay: '#faf8f2',
    ambientNight: '#1a1e26',
    ceilingColorDay: '#ebe6dc',
    ceilingColorNight: '#161a21',
    lampCount: 6,
    lampColors: ['#fff4cc'],
    skylightCount: 16,
  },
  features: [
    { wall: 'North', kind: 'window_row', label: 'Clerestory Windows & Gathering Benches', primaryColor: '#bae6fd', accentColor: '#c9a227', count: 5 },
    { wall: 'East', kind: 'window_row', label: 'East Manor Grounds Overlook', primaryColor: '#bae6fd', accentColor: '#c9a227', count: 4 },
  ],
});
