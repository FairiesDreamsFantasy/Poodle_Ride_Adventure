/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Garden of Peace 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const Garden3D = createScientificManor3DModule({
  id: 'Garden',
  name: 'Garden 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 60,
  floorPattern: 'grass_meadow',
  floorPrimaryColor: '#3a7d44',
  floorSecondaryColor: '#2d6a36',
  wallColorDay: '#87ceeb',
  wallColorNight: '#0f172a',
  trimColor: '#d4af37',
  isOutdoor: true,
  lighting: {
    ambientDay: '#e0f2fe',
    ambientNight: '#0f172a',
    ceilingColorDay: '#7dd3fc',
    ceilingColorNight: '#0b1120',
    lampCount: 0,
    skylightCount: 0,
  },
  features: [
    { wall: 'North', kind: 'double_door', label: 'Meditation Hall Rainbow Glass Doors & North Garden Wind Chimes', primaryColor: '#ec4899', accentColor: '#facc15' },
    { wall: 'South', kind: 'balcony_overlook', label: '40-Foot South Safety Barrier Overlooking Running Subway Below', primaryColor: '#d4af37' },
  ],
});
