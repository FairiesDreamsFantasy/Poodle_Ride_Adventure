/**
 * System/Engine/Resolver/Place/General/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * O(1) Place Resolver Engine for spatial dimensions, turning modes,
 * acoustic surface metadata, and path-vs-exploratory classification.
 */

import { MASTER_PLACE_REGISTRY, ResolvedPlaceMetadata } from '../Data';
import { AREA_BGM_PROFILES } from '@/src/System/AI/In-Game/Category/Sound/BGM/General/BGMEngine';
import { isDeprecatedAdventurePathArea } from '@/src/System/Engine/Computer_Science/Course_Graph';

export class PlaceResolverGeneralEngine {
  public static resolve(areaId: string): ResolvedPlaceMetadata {
    const found = MASTER_PLACE_REGISTRY.get(areaId);
    if (found) return found;

    return {
      id: areaId,
      name: areaId,
      width: 2000,
      height: 2000,
      material: 'Hardwood',
      isOutdoor: false,
      steeringMode: 'Exploratory',
      defaultTurningMode: 'FourDirection',
      isPathCourse: false,
      isDeprecated: isDeprecatedAdventurePathArea(areaId),
      laneCount: 0,
      laneWidthFeet: 0,
      totalTrackWidthFeet: 2000,
      bgmProfile: AREA_BGM_PROFILES['Foyer'],
    };
  }

  public static isExploratoryPlace(areaId: string): boolean {
    const place = this.resolve(areaId);
    return !place.isPathCourse;
  }

  public static isThreeLaneTrack(areaId: string): boolean {
    return this.resolve(areaId).isPathCourse;
  }

  public static getTurningMode(areaId: string) {
    return this.resolve(areaId).defaultTurningMode;
  }

  public static getDimensions(areaId: string): { width: number; height: number } {
    const place = this.resolve(areaId);
    return { width: place.width, height: place.height };
  }
}
