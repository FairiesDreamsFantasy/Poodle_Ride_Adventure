/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Arena/Architecture_3D/ManorVisualSuiteRegistry.ts
 *
 * Central Zero-Hardcode Visual Suite Registry connecting every Manor, Room,
 * Mezzanine, Warp House, Course, and World Arena to its calibrated
 * 2-D, 3-D, Polygons, and Pixelations modules.
 */

import { ArenaRegistryConfig } from '@/src/System/Registry/AI/In-Game/Category/Arena/General/index.tsx';
import { Manor3DSpec, FloorPattern } from './PerspectiveEngine';
import { ScientificManor3DModule, createScientificManor3DModule } from './ArchitecturalBlueprint';
import { ScientificManor2DModule, createScientificManor2DModule } from './Architectural2DEngine';
import { ScientificManorPolygonModule, createScientificManorPolygonModule } from './ArchitecturalPolygonEngine';
import { ScientificManorPixelationModule, createScientificManorPixelationModule } from './ArchitecturalPixelationEngine';

export interface ManorVisualSuite {
  readonly areaId: string;
  readonly spec: Manor3DSpec;
  readonly twoD: ScientificManor2DModule;
  readonly threeD: ScientificManor3DModule;
  readonly polygons: ScientificManorPolygonModule;
  readonly pixelations: ScientificManorPixelationModule;
}

const REGISTERED_SUITES = new Map<string, ManorVisualSuite>();
const SYNTHESIZED_CACHE = new Map<string, ManorVisualSuite>();

/**
 * Registers a handcrafted room/manor Manor3DSpec so its 2-D, 3-D, Polygons,
 * and Pixelations engines are immediately available across all Visual Settings.
 */
export function registerManorVisualSpec(areaId: string, spec: Manor3DSpec): ManorVisualSuite {
  const suite: ManorVisualSuite = {
    areaId,
    spec,
    twoD: createScientificManor2DModule(spec),
    threeD: createScientificManor3DModule(spec),
    polygons: createScientificManorPolygonModule(spec),
    pixelations: createScientificManorPixelationModule(spec),
  };
  REGISTERED_SUITES.set(areaId, suite);
  return suite;
}

function materialToVisualSpec(
  areaId: string,
  name: string,
  material: string,
  isOutdoor: boolean
): Manor3DSpec {
  let floorPattern: FloorPattern = 'ceramic_white';
  let floorPrimaryColor = '#f4f0ea';
  let floorSecondaryColor = '#dcd3c6';
  let wallColorDay = isOutdoor ? '#8ecae6' : '#f2e8dc';
  let wallColorNight = isOutdoor ? '#081020' : '#262134';
  let trimColor = '#d4af37';

  switch (material) {
    case 'CeramicTile':
      floorPattern = areaId === 'FrontPorch' ? 'checkered_pink_white' : 'ceramic_white';
      floorPrimaryColor = areaId === 'FrontPorch' ? '#f8bbd0' : '#f7f5f0';
      floorSecondaryColor = areaId === 'FrontPorch' ? '#ffffff' : '#dcd6cb';
      break;
    case 'Brick':
      floorPattern = 'brick_running_bond';
      floorPrimaryColor = '#a64b3a';
      floorSecondaryColor = '#7d3428';
      trimColor = '#c9a66b';
      break;
    case 'Hardwood':
      floorPattern = 'hardwood_plank';
      floorPrimaryColor = '#8d5b34';
      floorSecondaryColor = '#6b4222';
      break;
    case 'Marble':
      floorPattern = 'marble_veined';
      floorPrimaryColor = '#f2f4f8';
      floorSecondaryColor = '#cfd6e2';
      break;
    case 'Carpet':
    case 'Rug':
      floorPattern = 'carpet_plush';
      floorPrimaryColor = '#6a2c4f';
      floorSecondaryColor = '#c9a050';
      break;
    case 'Grass':
      floorPattern = 'grass_meadow';
      floorPrimaryColor = '#3f8f45';
      floorSecondaryColor = '#2c6e32';
      wallColorDay = '#87ceeb';
      break;
    case 'Stone':
    case 'Concrete':
    case 'Dirt':
      floorPattern = 'stone_flagstone';
      floorPrimaryColor = '#8b857c';
      floorSecondaryColor = '#69645c';
      break;
  }

  return {
    id: areaId,
    name,
    manor: areaId.startsWith('Allisons')
      ? "Allison's Manor"
      : areaId.startsWith('AdventureHouse')
      ? 'Adventure House'
      : areaId.startsWith('Wanda')
      ? "Wanda's Warp House"
      : areaId.startsWith('World_1') || areaId === 'Do_You_Remember_This'
      ? 'World 1'
      : 'Rasta-Manor',
    ceilingHeightFeet: isOutdoor ? 32 : 45,
    floorPattern,
    floorPrimaryColor,
    floorSecondaryColor,
    wallColorDay,
    wallColorNight,
    trimColor,
    isOutdoor,
    hasBrassRailing: areaId.includes('Mezzanine') || areaId.includes('Porch'),
    lighting: {
      ambientDay: isOutdoor ? '#ffffff' : '#fff8e7',
      ambientNight: isOutdoor ? '#111827' : '#241e33',
      ceilingColorDay: isOutdoor ? '#87ceeb' : '#faf5ec',
      ceilingColorNight: isOutdoor ? '#040712' : '#181426',
      lampCount: isOutdoor ? 3 : 6,
      skylightCount: isOutdoor ? 0 : 12,
    },
    features: [
      {
        wall: 'North',
        kind: isOutdoor ? 'archway' : 'door',
        label: `${name} North Threshold`,
        primaryColor: trimColor,
        accentColor: '#ffffff',
      },
      {
        wall: 'South',
        kind: 'door',
        label: `${name} South Threshold`,
        primaryColor: trimColor,
        accentColor: '#ffffff',
      },
    ],
  };
}

/**
 * Resolves the complete scientific visual suite (2-D, 3-D, Polygons, Pixelations)
 * for ANY area in the entire game—zero fallbacks to blank/stub behavior.
 */
export function resolveManorVisualSuite(areaId: string): ManorVisualSuite {
  const registered = REGISTERED_SUITES.get(areaId);
  if (registered) return registered;

  const cached = SYNTHESIZED_CACHE.get(areaId);
  if (cached) return cached;

  const def = ArenaRegistryConfig.areas.find((a) => a.id === areaId);
  const spec = materialToVisualSpec(
    areaId,
    def?.name ?? areaId,
    def?.material ?? 'CeramicTile',
    def?.isOutdoor ?? false
  );

  const suite: ManorVisualSuite = {
    areaId,
    spec,
    twoD: createScientificManor2DModule(spec),
    threeD: createScientificManor3DModule(spec),
    polygons: createScientificManorPolygonModule(spec),
    pixelations: createScientificManorPixelationModule(spec),
  };
  SYNTHESIZED_CACHE.set(areaId, suite);
  return suite;
}

export function getRegisteredVisualSuiteCount(): number {
  return REGISTERED_SUITES.size;
}
