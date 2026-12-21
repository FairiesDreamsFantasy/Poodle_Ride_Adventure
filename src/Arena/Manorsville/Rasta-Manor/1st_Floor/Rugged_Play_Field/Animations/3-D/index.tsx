/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Rugged Play Field 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const RuggedPlayField3D = {
  ...createScientificManor3DModule({
    id: 'RuggedPlayField',
    name: 'Rugged Play Field 3-D',
    manor: 'Rasta-Manor',
    ceilingHeightFeet: 40,
    floorPattern: 'ceramic_white',
    floorPrimaryColor: '#dcebd9',
    floorSecondaryColor: '#c2dbc0',
    wallColorDay: '#e8f5e9',
    wallColorNight: '#18261b',
    trimColor: '#2e7d32',
    lighting: {
      ambientDay: '#f1faf2',
      ambientNight: '#131f16',
      ceilingColorDay: '#d7ccc8',
      ceilingColorNight: '#211b18',
      lampCount: 8,
      lampColors: ['#fffbeb'],
      skylightCount: 24,
    },
    features: [
      { wall: 'North', kind: 'archway', label: 'Green-and-Gold Striped Foyer Archway', primaryColor: '#16a34a', accentColor: '#eab308' },
      { wall: 'South', kind: 'archway', label: 'Pink-and-White Striped Simulated Garden Archway', primaryColor: '#f472b6', accentColor: '#ffffff' },
    ],
  }),
  type: 'Perspective/3D' as const,
};
