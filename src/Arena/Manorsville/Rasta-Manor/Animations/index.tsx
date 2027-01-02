/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/Animations/index.tsx
 *
 * Finalized, Flattened Root Rasta-Manor Animations Suite.
 * Consolidates Manor3D, Manor2D, ManorPolygons, ManorPixelations, ManorGeometry,
 * ManorColorPalette, PatternPalette, and TexturePalette into a single canonical
 * module backed by System/Building_Blocks/ (Tiles, Skylights, Lighting).
 */

import { BuildingBlockTileAI } from '@/src/System/Building_Blocks/Tiles';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

const pinkTile = BuildingBlockTileAI.getTile('ceramic_tile_pink');
const whiteTile = BuildingBlockTileAI.getTile('ceramic_tile_white');

export const Manor3D = createScientificManor3DModule({
  id: 'RastaManor',
  name: 'Rasta-Manor Master 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 45,
  floorPattern: 'checkered_pink_white',
  floorPrimaryColor: pinkTile.colorDay,
  floorSecondaryColor: whiteTile.colorDay,
  wallColorDay: '#f8f5ef',
  wallColorNight: '#1a1d2b',
  trimColor: '#d4af37',
  lighting: {
    ambientDay: '#fffdf7',
    ambientNight: '#171a26',
    ceilingColorDay: '#f8f9fa',
    ceilingColorNight: '#192030',
    lampCount: 8,
    lampColors: ['#fff6cc', '#ffffff'],
    skylightCount: 75,
  },
  features: [
    {
      wall: 'North',
      kind: 'double_door',
      label: '20ft Blue Rainbow Sliding Doors & 5 Transom Windows',
      primaryColor: '#1e40af',
      accentColor: '#d4af37',
    },
    {
      wall: 'South',
      kind: 'archway',
      label: 'Sea-Green Wall & Green-and-Gold Striped Archway',
      primaryColor: '#2E8B57',
      accentColor: '#FFD700',
    },
    {
      wall: 'East',
      kind: 'door',
      label: 'Grand East Wing Doorway',
      primaryColor: '#d4af37',
      accentColor: '#f8f5ef',
    },
    {
      wall: 'West',
      kind: 'stairs',
      label: '19.5ft Sky Ramp, Rhino Safety Barrier & Cellar Ramp',
      primaryColor: '#add8e6',
      accentColor: '#d4af37',
    },
  ],
});

export const Manor2D = {
  ...createScientificManor2DModule(Manor3D.spec),
};

export const ManorPolygons = {
  ...createScientificManorPolygonModule(Manor3D.spec),
};

export const ManorPixelations = {
  ...createScientificManorPixelationModule(Manor3D.spec, 4),
};

export const ManorGeometry = {
  name: 'Manor Geometry',
  ceilingHeightFeet: 45,
  skylightCount: 75,
  skyRampWidthFeet: 19.5,
};

export const PatternPalette = {
  name: 'Pattern Palette',
  patterns: ['Solid', 'Stripes', 'Spots', 'Polka_Dots', 'Checkered_Ceramic'],
};

export const TexturePalette = {
  name: 'Texture Palette',
  textures: ['Ceramic_Glazed', 'Ceramic_Matte', 'Ceramic_Vitrified', 'Hardwood', 'Marble', 'Brass_Trim', 'Tempered_Glass'],
};

export const ManorColorPalette = {
  name: 'Manor Color Palette',
  tiles: BuildingBlockTileAI.getAllTiles(),
  patterns: PatternPalette.patterns,
  textures: TexturePalette.textures,
};

export const ManorAnimations = {
  name: 'Manor Animations',
  twoD: Manor2D,
  threeD: Manor3D,
  polygons: ManorPolygons,
  pixelations: ManorPixelations,
  geometry: ManorGeometry,
  colorPalette: ManorColorPalette,
};
