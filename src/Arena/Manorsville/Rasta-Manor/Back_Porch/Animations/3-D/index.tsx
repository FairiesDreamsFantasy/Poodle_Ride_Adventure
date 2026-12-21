/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Back Porch 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const BackPorch3D = createScientificManor3DModule({
  id: 'BackPorch',
  name: 'Back Porch 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 22,
  floorPattern: 'ceramic_white',
  floorPrimaryColor: '#ffffff',
  floorSecondaryColor: '#f1f5f9',
  wallColorDay: '#87ceeb',
  wallColorNight: '#12182b',
  trimColor: '#d4af37',
  isOutdoor: true,
  hasBrassRailing: true,
  lighting: {
    ambientDay: '#ffffff',
    ambientNight: '#1a2238',
    ceilingColorDay: '#f8fafc',
    ceilingColorNight: '#1e293b',
    lampCount: 10,
    lampColors: ['#fffbeb'],
    skylightCount: 20,
    solarPanelCount: 15,
  },
  features: [
    { wall: 'North', kind: 'door', label: 'Connecting Door & Serving Cutout Window', primaryColor: '#6b3e26', accentColor: '#d4af37' },
    { wall: 'South', kind: 'pillar_row', label: '200 White Overhang Columns & 4-ft Brass Railings', primaryColor: '#ffffff', accentColor: '#d4af37', count: 6 },
    { wall: 'East', kind: 'furniture', label: 'Wooden Benches, Side Tables & 3 Vending Machines', primaryColor: '#8b5a2b', accentColor: '#ef4444' },
    { wall: 'West', kind: 'furniture', label: 'Wooden Benches & Picnic Table', primaryColor: '#8b5a2b', accentColor: '#d4af37' },
  ],
});
