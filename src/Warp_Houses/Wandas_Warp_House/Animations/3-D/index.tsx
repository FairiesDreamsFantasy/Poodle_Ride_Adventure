/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Wanda's Warp House 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const ThreeDAnimations = createScientificManor3DModule({
  id: 'WandasWarpHouse',
  name: "Wanda's Warp House 3-D",
  manor: "Wanda's Warp House",
  ceilingHeightFeet: 24,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#8d5b32',
  floorSecondaryColor: '#6f4624',
  wallColorDay: '#f8fafc',
  wallColorNight: '#1e293b',
  trimColor: '#2563eb',
  lighting: {
    ambientDay: '#ffffff',
    ambientNight: '#172033',
    ceilingColorDay: '#e2e8f0',
    ceilingColorNight: '#111827',
    lampCount: 6,
    lampColors: ['#f8fafc', '#93c5fd'],
    skylightCount: 12,
  },
  features: [
    { wall: 'North', kind: 'artwork', label: 'White Brick & Blue Mortar Warp Portals', primaryColor: '#3b82f6', accentColor: '#d4af37' },
    { wall: 'West', kind: 'double_door', label: 'West Farm Hallway Double Sliding Doors', primaryColor: '#92400e', accentColor: '#d4af37' },
    { wall: 'East', kind: 'archway', label: 'East Brick Hallway Archway', primaryColor: '#b91c1c' },
  ],
});
