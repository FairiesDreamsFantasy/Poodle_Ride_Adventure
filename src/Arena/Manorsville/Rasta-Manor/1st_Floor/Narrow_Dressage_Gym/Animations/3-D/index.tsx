/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Narrow Dressage Gym 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const NarrowDressageGym3D = createScientificManor3DModule({
  id: 'NarrowDressageGym',
  name: 'Narrow Dressage Gym 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 28,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#b5834d',
  floorSecondaryColor: '#94683a',
  wallColorDay: '#f3f4f6',
  wallColorNight: '#1f2937',
  trimColor: '#d4af37',
  lighting: {
    ambientDay: '#ffffff',
    ambientNight: '#18202c',
    ceilingColorDay: '#e5e7eb',
    ceilingColorNight: '#111827',
    lampCount: 6,
    lampColors: ['#ffffff'],
    skylightCount: 16,
  },
  features: [
    { wall: 'East', kind: 'archway', label: 'The Grand Gym Archway', primaryColor: '#d4af37' },
    { wall: 'West', kind: 'door', label: 'Side Door to Brick West Manor Path', primaryColor: '#7c2d12', accentColor: '#d4af37' },
    { wall: 'South', kind: 'window_row', label: 'Spectator Area Viewing Gallery Windows', primaryColor: '#bae6fd', accentColor: '#d4af37', count: 5 },
  ],
});
