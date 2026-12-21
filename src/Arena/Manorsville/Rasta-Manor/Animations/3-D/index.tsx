/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Rasta-Manor Master 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const Manor3D = createScientificManor3DModule({
  id: 'RastaManor',
  name: 'Manor 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 45,
  floorPattern: 'checkered_pink_white',
  floorPrimaryColor: '#ffd1e3',
  floorSecondaryColor: '#ffffff',
  wallColorDay: '#f8f5ef',
  wallColorNight: '#1a1d2b',
  trimColor: '#d4af37',
  lighting: {
    ambientDay: '#fffdf7',
    ambientNight: '#171a26',
    ceilingColorDay: '#f3eee4',
    ceilingColorNight: '#141722',
    lampCount: 8,
    lampColors: ['#fff6cc', '#ffffff'],
    skylightCount: 32,
  },
  features: [
    { wall: 'North', kind: 'double_door', label: 'Grand Blue Foyer Entrance Doors', primaryColor: '#1e40af', accentColor: '#d4af37' },
    { wall: 'South', kind: 'archway', label: 'Green-and-Gold Striped Archway', primaryColor: '#16a34a', accentColor: '#eab308' },
  ],
});
