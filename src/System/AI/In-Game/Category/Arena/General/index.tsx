/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Arena/General/index.tsx
 * 
 * Master Arena AI Pipeline.
 * Formulates area metrics, boundary enforcement, and 
 * environmental acoustics based on registry blueprints.
 */

import { ArenaRegistryConfig } from '@/src/System/Registry/AI/In-Game/Category/Arena';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place/General';
import { ReverbProfileAI } from '@/src/System/AI/In-Game/Category/Sound/ReverbProfileAI';

export interface AreaMetrics {
  width: number;
  height: number;
  collisionMargin: number;
  renderThreshold: number;
  isOutdoor: boolean;
  material: string;
}

export interface AcousticProfile {
  echoDelay: number;
  reverbGain: number;
  spatialPresence: 'High' | 'Medium' | 'Low';
}

/**
 * Formulates detailed area metrics from PlaceResolverGeneralEngine (static + dynamic Smart Arenas).
 * Eliminates hardcoded 2000x2000 generic fallbacks.
 */
export const formulateAreaMetrics = (areaId: string): AreaMetrics => {
  const place = PlaceResolverGeneralEngine.resolve(areaId);
  const collisionMargin = Math.min(20, Math.max(4, Math.floor(Math.min(place.width, place.height) * 0.05)));

  return {
    width: place.width,
    height: place.height,
    collisionMargin,
    renderThreshold: Math.max(place.width, place.height) * 1.5,
    isOutdoor: place.isOutdoor,
    material: place.material
  };
};

/**
 * Calculates environmental acoustic parameters based on dynamic area material and Eyring-Norris RT60 physics.
 */
export const getEnvironmentalAcoustics = (areaId: string): AcousticProfile => {
  const place = PlaceResolverGeneralEngine.resolve(areaId);
  const dynamicSpec = ReverbProfileAI.resolveAreaSpec(areaId, place.width * 0.5, place.height * 0.5);

  switch (place.material) {
    case 'Stone':
      return { echoDelay: Math.round(dynamicSpec.reverbProfile.delayTime * 1000) || 300, reverbGain: 0.5, spatialPresence: 'High' };
    case 'Marble':
    case 'CeramicTile':
      return { echoDelay: Math.round(dynamicSpec.reverbProfile.delayTime * 1000) || 240, reverbGain: 0.45, spatialPresence: 'High' };
    case 'Hardwood':
      return { echoDelay: 150, reverbGain: 0.3, spatialPresence: 'Medium' };
    case 'Carpet':
    case 'Rug':
      return { echoDelay: 75, reverbGain: 0.1, spatialPresence: 'Low' };
    case 'Grass':
    case 'Dirt':
      return { echoDelay: 50, reverbGain: 0.05, spatialPresence: 'Low' };
    case 'Concrete':
      return { echoDelay: 200, reverbGain: 0.4, spatialPresence: 'High' };
    case 'Brick':
      return { echoDelay: 190, reverbGain: 0.36, spatialPresence: 'Medium' };
    default:
      return { echoDelay: 150, reverbGain: 0.2, spatialPresence: 'Medium' };
  }
};

export type ArenaDomainCategory =
  | 'RastaManor'
  | 'ManorsvilleExterior'
  | 'AdventureHouse'
  | 'AllisonsManor'
  | 'WandasWarpHouse'
  | 'MariasWarpCastle'
  | 'SelectorHouse'
  | 'PinkHouse'
  | 'StoryBookAndCourses'
  | 'World1'
  | 'AIGenerated';

/**
 * Classifies any areaId into its canonical domain so accessibility, rendering,
 * and spatial physics subsystems route cleanly without monolithic if/else chains.
 */
export const classifyArenaDomain = (areaId: string): ArenaDomainCategory => {
  if (areaId === 'AIGeneratedLevel' || areaId.startsWith('ai_gen_')) return 'AIGenerated';
  if (areaId === 'SelectorHouse' || areaId === 'Selector_House') return 'SelectorHouse';
  if (areaId === 'MariasWarpCastle') return 'MariasWarpCastle';
  if (areaId.startsWith('PinkHouse')) return 'PinkHouse';
  if (areaId.startsWith('AdventureHouse')) return 'AdventureHouse';
  if (
    areaId.startsWith('Wanda') ||
    areaId === 'WandasWarpHouse'
  ) {
    return 'WandasWarpHouse';
  }
  if (
    areaId.startsWith('Allisons') ||
    areaId === 'WesternWarpRoom' ||
    areaId === 'GardenSpecificWarpRoom' ||
    areaId === 'SoutheastCoastWarpRoom' ||
    areaId === 'FuturisticFrenzy' ||
    areaId === 'BabylonIsFinallyFallen' ||
    areaId === 'WesternTarsisEffect' ||
    areaId === 'PablotsFarm' ||
    areaId === 'PablotsPonyField' ||
    areaId === 'Barn' ||
    areaId === 'Barn2ndFloor'
  ) {
    return 'AllisonsManor';
  }
  if (
    areaId === 'FrontPorch' ||
    areaId === 'BackPorch' ||
    areaId === 'Sidewalk' ||
    areaId === 'Street' ||
    areaId === 'Garden' ||
    areaId === 'WestManorPath' ||
    areaId === 'EastManorPath' ||
    areaId.startsWith('Mini')
  ) {
    return 'ManorsvilleExterior';
  }
  if (
    areaId === 'Do_You_Remember_This' ||
    areaId.startsWith('World_1_') ||
    areaId.startsWith('World1_')
  ) {
    return 'World1';
  }
  if (
    areaId.startsWith('PoodleRideStoryBook') ||
    areaId.startsWith('PixelGardenGallop') ||
    areaId.startsWith('PrincessTrinika') ||
    areaId === 'Soca_Path' ||
    areaId === 'AdventurePath' ||
    areaId === 'HedgePath' ||
    areaId === 'RastafariCave' ||
    areaId === 'Overpass' ||
    areaId === 'Suburb' ||
    areaId === 'OpenTrench' ||
    areaId === 'ElevatedPath' ||
    areaId === 'PortalTunnel'
  ) {
    return 'StoryBookAndCourses';
  }
  return 'RastaManor';
};

export interface BoundaryDistances {
  North: number;
  South: number;
  East: number;
  West: number;
}

/**
 * Computes exact signed-clamped distances to all four cardinal boundaries
 * using the canonical manor coordinate frame (+Y = North, 0 = South, +X = East, 0 = West).
 */
export const computeBoundaryDistances = (
  x: number,
  y: number,
  areaId: string
): BoundaryDistances => {
  const metrics = formulateAreaMetrics(areaId);
  return {
    North: Math.max(0, metrics.height - y),
    South: Math.max(0, y),
    East: Math.max(0, metrics.width - x),
    West: Math.max(0, x),
  };
};

/**
 * Mathematically validates if coordinates are within the legal bounds of an area.
 * Prevents "quantum tunneling" or hardcoding drift errors.
 */
export const validateCoordinateIntegrity = (
  x: number, 
  y: number, 
  areaId: string
): { isValid: boolean; clampedX: number; clampedY: number } => {
  const metrics = formulateAreaMetrics(areaId);
  const margin = metrics.collisionMargin;
  
  const clampedX = Math.max(margin, Math.min(metrics.width - margin, x));
  const clampedY = Math.max(margin, Math.min(metrics.height - margin, y));
  
  return {
    isValid: x === clampedX && y === clampedY,
    clampedX,
    clampedY
  };
};

/**
 * Formulates a dynamic wall proximity description based on accurate cardinal boundary distances.
 * (No raw X/Y coordinates or room dimensions.)
 */
export const formulateWallDescription = (
  x: number,
  y: number,
  areaId: string,
  direction: 'North' | 'South' | 'East' | 'West'
): string => {
  const metrics = formulateAreaMetrics(areaId);
  const resolved = PlaceResolverGeneralEngine.resolve(areaId);
  const areaName = ArenaRegistryConfig.areas.find(a => a.id === areaId)?.name || resolved.name || areaId;
  const distances = computeBoundaryDistances(x, y, areaId);
  const distance = distances[direction];

  if (distance < metrics.collisionMargin * 2) {
    return `You are right against the ${direction} wall of the ${areaName}.`;
  } else if (distance < 100) {
    return `You are very close to the ${direction} wall of the ${areaName}.`;
  }
  
  return `The ${direction} wall of the ${areaName} lies ahead.`;
};
