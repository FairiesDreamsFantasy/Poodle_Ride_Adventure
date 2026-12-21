/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * East Grand Arcade 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const EastGrandArcade3D = createScientificManor3DModule({
  id: 'EastGrandArcade',
  name: 'East Grand Arcade 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 26,
  floorPattern: 'stone_flagstone',
  floorPrimaryColor: '#374151',
  floorSecondaryColor: '#1f2937',
  wallColorDay: '#312e81',
  wallColorNight: '#1e1b4b',
  trimColor: '#f59e0b',
  lighting: {
    ambientDay: '#3730a3',
    ambientNight: '#1e1b4b',
    ceilingColorDay: '#1e1b4b',
    ceilingColorNight: '#0f172a',
    lampCount: 8,
    lampColors: ['#f472b6', '#38bdf8', '#facc15', '#4ade80'],
    skylightCount: 0,
  },
  features: [
    { wall: 'West', kind: 'archway', label: 'Rugged Play Field Portal', primaryColor: '#f59e0b' },
    { wall: 'East', kind: 'furniture', label: 'Illuminated Arcade Cabinets', primaryColor: '#ec4899', accentColor: '#38bdf8' },
  ],
});
