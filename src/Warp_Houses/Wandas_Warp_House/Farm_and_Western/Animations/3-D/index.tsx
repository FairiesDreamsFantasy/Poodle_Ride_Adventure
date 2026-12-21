/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Wanda's Farm and Western Wing 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const ThreeDAnimations = createScientificManor3DModule({
  id: 'WandaWestBarnWarpHouse',
  name: "Wanda's Farm & Western 3-D",
  manor: "Wanda's Warp House",
  ceilingHeightFeet: 22,
  floorPattern: 'hardwood_plank',
  floorPrimaryColor: '#7c4d2b',
  floorSecondaryColor: '#5c371d',
  wallColorDay: '#991b1b',
  wallColorNight: '#450a0a',
  trimColor: '#f8fafc',
  lighting: {
    ambientDay: '#fef2f2',
    ambientNight: '#2c0a0a',
    ceilingColorDay: '#7f1d1d',
    ceilingColorNight: '#290707',
    lampCount: 4,
    lampColors: ['#fef08a'],
    skylightCount: 8,
  },
  features: [
    { wall: 'North', kind: 'artwork', label: "Trinika's Pony Paths Warp & Slotted Cowboy Table", primaryColor: '#d97706', accentColor: '#fef08a' },
    { wall: 'East', kind: 'door', label: 'Rustic Wooden Gate to West Farm Hallway', primaryColor: '#92400e', accentColor: '#f8fafc' },
  ],
});
