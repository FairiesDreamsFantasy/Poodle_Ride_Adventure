/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Simulated Garden Area 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const SimulatedGardenArea3D = createScientificManor3DModule({
  id: 'SimulatedGardenArea',
  name: 'Simulated Garden Area 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 38,
  floorPattern: 'ceramic_white',
  floorPrimaryColor: '#eef8f0',
  floorSecondaryColor: '#d7ebd9',
  wallColorDay: '#d9f2dc',
  wallColorNight: '#16291b',
  trimColor: '#d4af37',
  lighting: {
    ambientDay: '#f0fdf4',
    ambientNight: '#122116',
    ceilingColorDay: '#ccebd0',
    ceilingColorNight: '#101d13',
    lampCount: 8,
    lampColors: ['#fffde7', '#dcfce7'],
    skylightCount: 32,
  },
  features: [
    { wall: 'North', kind: 'archway', label: 'Pink-and-White Striped Archway to Rugged Play Field', primaryColor: '#f472b6', accentColor: '#ffffff' },
    { wall: 'South', kind: 'double_door', label: '20-Foot Sliding Door with Japanese & Ethiopian Windows', primaryColor: '#8b5a2b', accentColor: '#d4af37' },
    { wall: 'East', kind: 'window_row', label: '100 Circular Brass-Trimmed Windows', primaryColor: '#bae6fd', accentColor: '#d4af37', count: 6 },
    { wall: 'West', kind: 'artwork', label: 'Vibrant Garden Scene Paintings', primaryColor: '#22c55e', accentColor: '#f472b6' },
  ],
});
