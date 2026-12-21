/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Sky Foyer 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const SkyFoyer3D = createScientificManor3DModule({
  id: 'SkyFoyer',
  name: 'Sky Foyer 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 20,
  floorPattern: 'checkered_pink_white',
  floorPrimaryColor: '#ffd1e3',
  floorSecondaryColor: '#ffffff',
  wallColorDay: '#f8f4ec',
  wallColorNight: '#1a1e2e',
  trimColor: '#d4af37',
  hasGlassBarrier: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#fffdf7',
    ambientNight: '#171b29',
    ceilingColorDay: '#f0eadc',
    ceilingColorNight: '#141724',
    lampCount: 8,
    lampColors: ['#fff4b8', '#ffffff'],
    skylightCount: 24,
  },
  features: [
    { wall: 'North', kind: 'artwork', label: 'Relocated Lions Picture & Rabbit Carvings', primaryColor: '#eab308', accentColor: '#d4af37' },
    { wall: 'East', kind: 'artwork', label: 'Grand Woven Tapestry of Ghana & New Kinxton City', primaryColor: '#15803d', accentColor: '#eab308' },
    { wall: 'West', kind: 'archway', label: 'Archway to Grand Playground Perimeter & 19.5ft Sky Ramp', primaryColor: '#2563eb', accentColor: '#d4af37' },
    { wall: 'South', kind: 'balcony_overlook', label: 'Glass Barrier Overlooking Floor Foyer 25ft Below', primaryColor: '#d4af37' },
  ],
});
