/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * The Grand Gym 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const TheGrandGym3D = createScientificManor3DModule({
  id: 'TheGrandGym',
  name: 'The Grand Gym 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 34,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#c18d52',
  floorSecondaryColor: '#9e6f3a',
  wallColorDay: '#f4f6f8',
  wallColorNight: '#1e2430',
  trimColor: '#d4af37',
  lighting: {
    ambientDay: '#ffffff',
    ambientNight: '#171c26',
    ceilingColorDay: '#e5e9ef',
    ceilingColorNight: '#121620',
    lampCount: 8,
    lampColors: ['#ffffff'],
    skylightCount: 24,
  },
  features: [
    { wall: 'North', kind: 'archway', label: 'West Grand Arcade Archway', primaryColor: '#d4af37' },
    { wall: 'West', kind: 'archway', label: 'Narrow Dressage Gym Archway', primaryColor: '#d4af37' },
  ],
});
