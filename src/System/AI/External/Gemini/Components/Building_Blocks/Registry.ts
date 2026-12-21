/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Building_Blocks/Registry.ts
 *
 * Comprehensive registry of pre-baked exploratory, path-based, and hybrid building blocks.
 */

import { BuildingBlockDefinition } from './Types';

export const GEMINI_BUILDING_BLOCK_REGISTRY: BuildingBlockDefinition[] = [
  {
    id: 'exploratory_meadow_sanctuary',
    name: 'Meadow Sanctuary',
    category: 'Exploratory',
    widthFeet: 1600,
    lengthFeet: 1200,
    material: 'Grass',
    isOutdoor: true,
    surfaceType: 'Lush Green Pasture Grass',
    primarySurfaceId: 'grass',
    substrateSurfaceId: 'soil',
    substrateCoupling: 0.72,
    theme: 'Peaceful rolling pasture with wildflowers and whispering oaks',
    reverbDecaySec: 0.45,
    helmholtzHz: 75,
    scenery: ['Oak Trees', 'Wildflower Patches', 'Grazing Poodles', 'Sunlit Canopies'],
    hotspots: [
      { x: 400, y: 300, type: 'ribbon_pickup' },
      { x: 1200, y: 900, type: 'scenic_chime' },
    ],
    longDescription: 'An expansive exploratory pasture featuring lush green turf, natural microclimate acoustics, and gentle morning sunlight.',
  },
  {
    id: 'path_gallop_track_alpha',
    name: 'Gallop Track Alpha',
    category: 'PathBased',
    widthFeet: 120,
    lengthFeet: 5000,
    material: 'Concrete',
    isOutdoor: true,
    surfaceType: 'Polished Equestrian Paddock Track',
    primarySurfaceId: 'concrete',
    substrateSurfaceId: 'gravel',
    substrateCoupling: 0.85,
    theme: 'Calibrated 3-lane equestrian training and canter speedway',
    reverbDecaySec: 0.6,
    helmholtzHz: 110,
    scenery: ['Starting Gates', 'Distance Markers', 'White Picket Fences', 'Finishing Archway'],
    hotspots: [
      { x: 60, y: 1000, type: 'speed_boost' },
      { x: 60, y: 3000, type: 'coin_cluster' },
    ],
    longDescription: 'A calibrated 3-lane path course designed for crisp 300ms/400ms gallop rhythm training and distance telemetry.',
  },
  {
    id: 'hybrid_manor_pavilion',
    name: 'Manor Pavilion Courtyard',
    category: 'Hybrid',
    widthFeet: 2000,
    lengthFeet: 1800,
    material: 'CeramicTile',
    isOutdoor: false,
    surfaceType: 'Polished Ceramic Foyer Tiles with Garden Atrium',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'concrete',
    substrateCoupling: 0.5,
    theme: 'Grand architectural hybrid hall blending indoor luxury with open atrium gardens',
    reverbDecaySec: 1.25,
    helmholtzHz: 95,
    scenery: ['Marble Pillars', 'Indoor Fountains', 'Stained Glass Skylights', 'Brass Railings'],
    hotspots: [
      { x: 1000, y: 900, type: 'teleport_gate' },
      { x: 500, y: 500, type: 'ribbon_pickup' },
    ],
    longDescription: 'A balanced hybrid building block combining enclosed marble chambers with central open-air sky atriums and acoustic echoes.',
  },
  {
    id: 'exploratory_idrens_observatory',
    name: 'Idrens Starlight Observatory',
    category: 'Exploratory',
    widthFeet: 2240,
    lengthFeet: 1480,
    material: 'Concrete',
    isOutdoor: true,
    surfaceType: 'Honed Limestone Celestial Terrace',
    primarySurfaceId: 'concrete',
    substrateSurfaceId: 'bedrock',
    substrateCoupling: 0.44,
    theme: 'Open-sky astronomical terrace with brass astrolabes and serene horizon echoes',
    reverbDecaySec: 0.68,
    helmholtzHz: 88,
    scenery: ['Brass Meridian Arches', 'Celestial Mosaic', 'Cedar Benches', 'Starlight Lanterns'],
    hotspots: [
      { x: 1120, y: 740, type: 'scenic_chime' },
      { x: 560, y: 1100, type: 'ribbon_pickup' },
    ],
    longDescription: 'An open-sky observatory gallery modeled with golden-ratio limestone courtyards and soft celestial horizon acoustics.',
  },
  {
    id: 'path_crimson_torii_way',
    name: 'Crimson Cedar Torii Way',
    category: 'PathBased',
    widthFeet: 140,
    lengthFeet: 4600,
    material: 'Hardwood',
    isOutdoor: true,
    surfaceType: 'Warm Hinoki Cedar Walk & Compacted Path',
    primarySurfaceId: 'hardwood',
    substrateSurfaceId: 'gravel',
    substrateCoupling: 0.78,
    theme: 'Rhythmic timber walkway lined with crimson lantern gates and mountain mist',
    reverbDecaySec: 0.52,
    helmholtzHz: 118,
    scenery: ['Crimson Cedar Arches', 'Hanging Lanterns', 'Bamboo Groves', 'Stone Mileposts'],
    hotspots: [
      { x: 70, y: 1400, type: 'speed_boost' },
      { x: 70, y: 3400, type: 'scenic_chime' },
    ],
    longDescription: 'A serene 3-lane timber promenade calibrated for rhythmic 300ms and 400ms canter acoustics beneath cedar arches.',
  },
  {
    id: 'hybrid_bamboo_cloister',
    name: 'Emerald Bamboo Cloister',
    category: 'Hybrid',
    widthFeet: 1880,
    lengthFeet: 1640,
    material: 'Grass',
    isOutdoor: true,
    surfaceType: 'Manicured Clover Turf & Timber Veranda',
    primarySurfaceId: 'grass',
    substrateSurfaceId: 'soil',
    substrateCoupling: 0.68,
    theme: 'Tranquil courtyard weaving timber verandas through sunlit bamboo groves',
    reverbDecaySec: 0.79,
    helmholtzHz: 92,
    scenery: ['Swaying Bamboo', 'Koi Stepping Stones', 'Timber Verandas', 'Wind Chimes'],
    hotspots: [
      { x: 940, y: 820, type: 'ribbon_pickup' },
      { x: 1420, y: 1220, type: 'scenic_chime' },
    ],
    longDescription: 'A meditative hybrid cloister uniting wide exploratory lawns with structured cedar veranda paths.',
  },
  {
    id: 'exploratory_clover_amphitheater',
    name: 'Moonlit Clover Amphitheater',
    category: 'Exploratory',
    widthFeet: 1520,
    lengthFeet: 1320,
    material: 'Grass',
    isOutdoor: true,
    surfaceType: 'Soft Velvet Clover Field',
    primarySurfaceId: 'grass',
    substrateSurfaceId: 'soil',
    substrateCoupling: 0.74,
    theme: 'Concentric amphitheater terraces under peaceful twilight chimes',
    reverbDecaySec: 0.56,
    helmholtzHz: 82,
    scenery: ['Tiered Clover Rings', 'Silver Bells', 'Whispering Willows', 'Garden Pavilions'],
    hotspots: [
      { x: 760, y: 660, type: 'scenic_chime' },
      { x: 380, y: 940, type: 'ribbon_pickup' },
    ],
    longDescription: 'A terraced clover amphitheater engineered with natural outdoor acoustic decay and polygonal garden terraces.',
  },
];

export class GeminiBuildingBlockRegistry {
  public static getAll(): BuildingBlockDefinition[] {
    return GEMINI_BUILDING_BLOCK_REGISTRY;
  }

  public static getByCategory(category: BuildingBlockDefinition['category']): BuildingBlockDefinition[] {
    return GEMINI_BUILDING_BLOCK_REGISTRY.filter((b) => b.category === category);
  }

  public static getById(id: string): BuildingBlockDefinition | undefined {
    return GEMINI_BUILDING_BLOCK_REGISTRY.find((b) => b.id === id);
  }
}
