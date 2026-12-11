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
    default:
      return { echoDelay: 150, reverbGain: 0.2, spatialPresence: 'Medium' };
  }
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
 * Formulates a dynamic wall description based on distance to boundaries.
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
  
  let distance = 0;
  switch (direction) {
    case 'North': distance = y; break;
    case 'South': distance = metrics.height - y; break;
    case 'East': distance = metrics.width - x; break;
    case 'West': distance = x; break;
  }

  if (distance < metrics.collisionMargin * 2) {
    return `You are touching the ${direction} wall of the ${areaName}.`;
  } else if (distance < 100) {
    return `You are very close to the ${direction} wall of the ${areaName}.`;
  }
  
  return `The ${direction} wall of the ${areaName} is ahead.`;
};
