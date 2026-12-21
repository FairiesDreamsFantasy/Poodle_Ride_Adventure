/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Kitchen 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const Kitchen3D = createScientificManor3DModule({
  id: 'Kitchen',
  name: 'Kitchen 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 22,
  floorPattern: 'stone_flagstone',
  floorPrimaryColor: '#d6d3d1',
  floorSecondaryColor: '#a8a29e',
  wallColorDay: '#f5f5f4',
  wallColorNight: '#292524',
  trimColor: '#94a3b8',
  lighting: {
    ambientDay: '#ffffff',
    ambientNight: '#1c1917',
    ceilingColorDay: '#e7e5e4',
    ceilingColorNight: '#171412',
    lampCount: 6,
    lampColors: ['#ffffff'],
    skylightCount: 8,
  },
  features: [
    { wall: 'North', kind: 'furniture', label: 'Commercial Counters, Wall Ovens & Japanese Cooking Range', primaryColor: '#cbd5e1', accentColor: '#475569' },
    { wall: 'East', kind: 'door', label: 'Dishwasher Room Doorway', primaryColor: '#64748b', accentColor: '#d4af37' },
    { wall: 'South', kind: 'door', label: 'Back Porch Connecting Doorway', primaryColor: '#6b3e26', accentColor: '#d4af37' },
  ],
});
