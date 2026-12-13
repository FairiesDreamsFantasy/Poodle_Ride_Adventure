/**
 * System/Engine/Resolver/Place/General/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * O(1) Place Resolver Engine for spatial dimensions, turning modes,
 * acoustic surface metadata, and path-vs-exploratory classification.
 */

import { MASTER_PLACE_REGISTRY, DYNAMIC_PLACE_REGISTRY, buildPlaceEntry, ResolvedPlaceMetadata } from '../Data';
import { AREA_BGM_PROFILES } from '@/src/System/AI/In-Game/Category/Sound/BGM/General/BGMEngine';
import { CourseGraphEngine, isDeprecatedAdventurePathArea } from '@/src/System/Engine/Computer_Science/Course_Graph';
import { AreaRegistryDefinition } from '@/src/System/Registry/AI/In-Game/Category/Arena';
import { SurfaceResolverEngine } from '@/src/System/Engine/Resolver/Surface';

export class PlaceResolverGeneralEngine {
  public static registerDynamicPlace(def: AreaRegistryDefinition): ResolvedPlaceMetadata {
    const entry = buildPlaceEntry(def);
    DYNAMIC_PLACE_REGISTRY.set(def.id, entry);
    return entry;
  }

  public static resolve(areaId: string): ResolvedPlaceMetadata {
    const found = DYNAMIC_PLACE_REGISTRY.get(areaId) ?? MASTER_PLACE_REGISTRY.get(areaId);
    if (found) return found;

    const seg = CourseGraphEngine.getSegment(areaId);
    const surfaceBlueprint = SurfaceResolverEngine.resolveBlueprint(areaId);
    const width = seg ? seg.widthFeet : (areaId.toLowerCase().includes('path') ? 80 : 1200);
    const height = seg ? seg.lengthFeet : (areaId.toLowerCase().includes('path') ? 4800 : 1200);
    const inferredMaterial: AreaRegistryDefinition['material'] =
      surfaceBlueprint.primarySurfaceId === 'ceramic_tile'
        ? 'CeramicTile'
        : surfaceBlueprint.primarySurfaceId === 'grass'
        ? 'Grass'
        : surfaceBlueprint.primarySurfaceId === 'dirt' || surfaceBlueprint.primarySurfaceId === 'soil'
        ? 'Dirt'
        : surfaceBlueprint.primarySurfaceId === 'stone' || surfaceBlueprint.primarySurfaceId === 'slate'
        ? 'Stone'
        : surfaceBlueprint.primarySurfaceId === 'concrete' || surfaceBlueprint.primarySurfaceId === 'asphalt'
        ? 'Concrete'
        : surfaceBlueprint.primarySurfaceId === 'carpet'
        ? 'Carpet'
        : surfaceBlueprint.primarySurfaceId === 'rug'
        ? 'Rug'
        : 'Hardwood';

    return {
      id: areaId,
      name: seg ? seg.name : areaId,
      width,
      height,
      material: inferredMaterial,
      isOutdoor: surfaceBlueprint.isOutdoor,
      steeringMode: seg ? seg.steeringMode : 'Exploratory',
      defaultTurningMode: seg ? seg.turningMode : 'Full360',
      isPathCourse: Boolean(seg?.isTrackSegment),
      isDeprecated: isDeprecatedAdventurePathArea(areaId),
      laneCount: seg?.isTrackSegment ? 3 : 0,
      laneWidthFeet: seg?.isTrackSegment ? 16 : 0,
      totalTrackWidthFeet: width,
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
