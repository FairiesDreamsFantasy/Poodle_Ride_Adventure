/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * West Grand Arcade 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const WestGrandArcade3D = createScientificManor3DModule({
  id: 'WestGrandArcade',
  name: 'West Grand Arcade 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 26,
  floorPattern: 'stone_flagstone',
  floorPrimaryColor: '#374151',
  floorSecondaryColor: '#1f2937',
  wallColorDay: '#312e81',
  wallColorNight: '#1e1b4b',
  trimColor: '#eab308',
  lighting: {
    ambientDay: '#3730a3',
    ambientNight: '#1e1b4b',
    ceilingColorDay: '#1e1b4b',
    ceilingColorNight: '#0f172a',
    lampCount: 8,
    lampColors: ['#38bdf8', '#facc15', '#a855f7', '#4ade80'],
    skylightCount: 0,
  },
  features: [
    { wall: 'North', kind: 'archway', label: 'Grand Indoor Playground Archway', primaryColor: '#22c55e' },
    { wall: 'South', kind: 'archway', label: 'The Grand Gym Archway', primaryColor: '#eab308' },
    { wall: 'East', kind: 'archway', label: 'Rugged Play Field Archway', primaryColor: '#38bdf8' },
  ],
});
