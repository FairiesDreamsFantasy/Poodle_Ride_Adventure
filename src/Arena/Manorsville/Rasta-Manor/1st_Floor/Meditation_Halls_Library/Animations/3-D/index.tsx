/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Meditation Hall's Library 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const MeditationHallsLibrary3D = createScientificManor3DModule({
  id: 'MeditationHallLibrary',
  name: 'Meditation Hall Library 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 26,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#7a4e2b',
  floorSecondaryColor: '#5c391d',
  wallColorDay: '#efe5d6',
  wallColorNight: '#241e18',
  trimColor: '#c9a227',
  lighting: {
    ambientDay: '#faf3e6',
    ambientNight: '#1c1712',
    ceilingColorDay: '#e6d8c3',
    ceilingColorNight: '#17130f',
    lampCount: 5,
    lampColors: ['#ffe6a8'],
    skylightCount: 8,
  },
  features: [
    { wall: 'North', kind: 'furniture', label: 'Polished Wood Library Bookshelves', primaryColor: '#6b3e26', accentColor: '#c9a227' },
    { wall: 'South', kind: 'double_door', label: 'Double Steel Librarian Door with LED Indicator', primaryColor: '#94a3b8', accentColor: '#22c55e' },
    { wall: 'East', kind: 'archway', label: 'Meditation Hall Archway', primaryColor: '#c9a227' },
    { wall: 'West', kind: 'archway', label: 'Lobby Corridor Archway', primaryColor: '#c9a227' },
  ],
});
