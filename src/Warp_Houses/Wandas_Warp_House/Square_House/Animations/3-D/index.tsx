/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Wanda's Square House 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const ThreeDAnimations = createScientificManor3DModule({
  id: 'WandaEastSquareHouse',
  name: "Wanda's Square House 3-D",
  manor: "Wanda's Warp House",
  ceilingHeightFeet: 24,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#996633',
  floorSecondaryColor: '#7a4f24',
  wallColorDay: '#f1f5f9',
  wallColorNight: '#1e293b',
  trimColor: '#d4af37',
  lighting: {
    ambientDay: '#f8fafc',
    ambientNight: '#172033',
    ceilingColorDay: '#e2e8f0',
    ceilingColorNight: '#111827',
    lampCount: 6,
    lampColors: ['#fffbe6'],
    skylightCount: 16,
  },
  features: [
    { wall: 'North', kind: 'artwork', label: 'Calibrated Warp Pavilion Murals', primaryColor: '#6366f1', accentColor: '#d4af37' },
    { wall: 'West', kind: 'door', label: 'Doorway to East Brick Hallway', primaryColor: '#b91c1c', accentColor: '#d4af37' },
  ],
});
