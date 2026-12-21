/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * The Grand Playground 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const TheGrandPlayground3D = createScientificManor3DModule({
  id: 'TheGrandPlayground',
  name: 'The Grand Playground 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 42,
  floorPattern: 'grass_meadow',
  floorPrimaryColor: '#2d6a4f',
  floorSecondaryColor: '#1b4332',
  wallColorDay: '#ecfdf5',
  wallColorNight: '#13261d',
  trimColor: '#d4af37',
  lighting: {
    ambientDay: '#f0fdf4',
    ambientNight: '#102119',
    ceilingColorDay: '#d1fae5',
    ceilingColorNight: '#0d1b14',
    lampCount: 8,
    lampColors: ['#ffffff', '#fef08a'],
    skylightCount: 40,
  },
  features: [
    { wall: 'East', kind: 'archway', label: 'Floor Foyer Archway', primaryColor: '#d4af37' },
    { wall: 'South', kind: 'archway', label: 'West Grand Arcade Archway', primaryColor: '#22c55e' },
    { wall: 'West', kind: 'double_door', label: 'Communal Store Glass Sliding Doors', primaryColor: '#bae6fd', accentColor: '#d4af37' },
  ],
});
