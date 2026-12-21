/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Engine/Resolver/Place/Data/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Single Authoritative Place Metadata Registry unifying ArenaRegistryConfig,
 * Acoustic BGM Profiles, 3-Lane Track Classification, and Turning Mode Semantics.
 */

import { ArenaRegistryConfig, AreaRegistryDefinition } from '@/src/System/Registry/AI/In-Game/Category/Arena';
import { BGMTrackProfile, resolveBGMProfileForArea } from '@/src/System/AI/In-Game/Category/Sound/BGM/General/BGMEngine';
import {
  CourseGraphEngine,
  CourseSteeringMode,
  CourseTurningMode,
  LANE_WIDTH_FEET,
  PATH_LANE_COUNT,
  TOTAL_PATH_WIDTH_FEET,
  isDeprecatedAdventurePathArea,
} from '@/src/System/Engine/Computer_Science/Course_Graph';

export interface ResolvedPlaceMetadata {
  id: string;
  name: string;
  width: number;
  height: number;
  material: AreaRegistryDefinition['material'];
  isOutdoor: boolean;
  steeringMode: CourseSteeringMode;
  defaultTurningMode: CourseTurningMode;
  isPathCourse: boolean;
  isDeprecated: boolean;
  laneCount: number;
  laneWidthFeet: number;
  totalTrackWidthFeet: number;
  bgmProfile: BGMTrackProfile;
}

function resolveDefaultTurningMode(areaId: string, steeringMode: CourseSteeringMode): CourseTurningMode {
  if (areaId === 'WandasWarpHouse' || areaId === 'WandaPlatform') {
    return 'EightDirection';
  }
  if (steeringMode === 'AutoCompassStrafe') {
    return 'FourDirection';
  }
  if (
    areaId.startsWith('World_1_Level_') ||
    areaId === 'Do_You_Remember_This' ||
    areaId.includes('StoryBookCourse') ||
    areaId.includes('StoryBookDecision') ||
    areaId.includes('StoryBookInitialPath') ||
    areaId.startsWith('PinkHouse') ||
    areaId === 'TheGrandPlayground' ||
    areaId === 'SimulatedGardenArea'
  ) {
    return 'Full360';
  }
  return 'FourDirection';
}

export function buildPlaceEntry(def: AreaRegistryDefinition): ResolvedPlaceMetadata {
  const seg = CourseGraphEngine.getSegment(def.id);
  const isDeprecated = isDeprecatedAdventurePathArea(def.id);
  const isPathCourse = !isDeprecated && Boolean(seg?.isTrackSegment);
  const steeringMode: CourseSteeringMode = seg
    ? seg.steeringMode
    : isDeprecated
    ? 'Exploratory'
    : 'Exploratory';

  const bgmProfile = resolveBGMProfileForArea(def.id);

  return {
    id: def.id,
    name: def.name,
    width: def.width,
    height: def.height,
    material: def.material,
    isOutdoor: def.isOutdoor,
    steeringMode,
    defaultTurningMode: seg ? seg.turningMode : resolveDefaultTurningMode(def.id, steeringMode),
    isPathCourse,
    isDeprecated,
    laneCount: isPathCourse ? PATH_LANE_COUNT : 0,
    laneWidthFeet: isPathCourse ? LANE_WIDTH_FEET : 0,
    totalTrackWidthFeet: isPathCourse ? TOTAL_PATH_WIDTH_FEET : def.width,
    bgmProfile,
  };
}

export const MASTER_PLACE_REGISTRY: ReadonlyMap<string, ResolvedPlaceMetadata> = new Map(
  ArenaRegistryConfig.areas.map((def) => [def.id, buildPlaceEntry(def)])
);

export const DYNAMIC_PLACE_REGISTRY: Map<string, ResolvedPlaceMetadata> = new Map();
