/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Accessibility/Arena/index.ts
 *
 * Master Modular Accessibility Arena Router.
 * Eliminates monolithic if/else chains by delegating inspection and wall narration
 * to dedicated domain folders:
 * - Interactive_Objects/
 * - Manorsville/
 * - Rasta_Manor/
 * - Adventure_House/
 * - Allisons_Manor/
 * - Warp_Houses/
 * - Courses_And_Worlds/
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import {
  classifyArenaDomain,
  computeBoundaryDistances,
  formulateAreaMetrics,
} from '@/src/System/AI/In-Game/Category/Arena/General';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { inspectNearbyInteractiveObject } from './Interactive_Objects';
import { getManorsvilleWallProfile, inspectManorsvilleExterior } from './Manorsville';
import { getRastaManorWallProfile, inspectRastaManor } from './Rasta_Manor';
import { getAdventureHouseWallProfile, inspectAdventureHouse } from './Adventure_House';
import { getAllisonsManorWallProfile, inspectAllisonsManor } from './Allisons_Manor';
import { getWarpHousesWallProfile, inspectWarpHouses } from './Warp_Houses';
import { getCourseOrWorldWallProfile, inspectCourseOrWorld } from './Courses_And_Worlds';
import {
  getLeftRightWalls,
  normalizeCardinalDirection,
  type ArenaInspectionResult,
  type WallSetDescription,
} from './Types';

export * from './Types';
export * from './Interactive_Objects';
export * from './Manorsville';
export * from './Rasta_Manor';
export * from './Adventure_House';
export * from './Allisons_Manor';
export * from './Warp_Houses';
export * from './Courses_And_Worlds';

/**
 * Resolves the canonical 4-wall architectural profile for any area in the game.
 */
export function resolveAreaWallProfile(area: string, level: string = 'Floor'): WallSetDescription {
  const domain = classifyArenaDomain(area);

  let profile: WallSetDescription | null = null;
  switch (domain) {
    case 'ManorsvilleExterior':
      profile = getManorsvilleWallProfile(area);
      break;
    case 'RastaManor':
      profile = getRastaManorWallProfile(area, level);
      break;
    case 'AdventureHouse':
      profile = getAdventureHouseWallProfile(area);
      break;
    case 'AllisonsManor':
      profile = getAllisonsManorWallProfile(area);
      break;
    case 'WandasWarpHouse':
    case 'MariasWarpCastle':
    case 'SelectorHouse':
    case 'PinkHouse':
      profile = getWarpHousesWallProfile(area);
      break;
    case 'StoryBookAndCourses':
    case 'World1':
    case 'AIGenerated':
      profile = getCourseOrWorldWallProfile(area);
      break;
  }

  if (profile) return profile;

  // Cross-domain safety fallback lookup before generic PlaceResolver naming
  const crossLookup =
    getRastaManorWallProfile(area, level) ||
    getManorsvilleWallProfile(area) ||
    getAllisonsManorWallProfile(area) ||
    getWarpHousesWallProfile(area) ||
    getAdventureHouseWallProfile(area) ||
    getCourseOrWorldWallProfile(area);

  if (crossLookup) return crossLookup;

  const place = PlaceResolverGeneralEngine.resolve(area);
  const label = place?.name || area;
  return {
    North: `North wall of ${label}`,
    South: `South wall of ${label}`,
    East: `East wall of ${label}`,
    West: `West wall of ${label}`,
  };
}

/**
 * Builds the directional Ahead / Left / Right wall summary used by Shift+MultiTap
 * and wall-collision narration, with accurate proximity phrasing and ZERO raw coordinates.
 */
export function resolveDirectionalWallSummary(
  direction: string,
  area: string,
  x: number,
  y: number,
  level: string = 'Floor'
): string {
  const profile = resolveAreaWallProfile(area, level);
  const facing = normalizeCardinalDirection(direction);
  const { ahead, left, right } = getLeftRightWalls(facing);
  const metrics = formulateAreaMetrics(area);
  const dists = computeBoundaryDistances(x, y, area);
  const proxThreshold = Math.min(
    50,
    Math.max(metrics.collisionMargin, Math.floor(Math.min(metrics.width, metrics.height) * 0.1))
  );

  const tagProximity = (dist: number, desc: string): string =>
    dist <= proxThreshold ? `${desc} (very close)` : `${desc} in the distance`;

  const aheadDesc = tagProximity(dists[ahead], profile[ahead]);
  const leftDesc = tagProximity(dists[left], profile[left]);
  const rightDesc = tagProximity(dists[right], profile[right]);

  return `Ahead of you is the ${aheadDesc}. On your left is the ${leftDesc}, and on your right is the ${rightDesc}.`;
}

/**
 * Master Information Input ('i' / 'q') Inspection Pipeline:
 * - Tier 1: Nearby / facing Interactive Objects (items, levers, doors, elevators, valves, vending machines, gates)
 * - Tier 2: Domain-specific architectural features & parts of the room/place ahead
 * - Tier 3: Contextual wall / boundary description
 * Strictly ZERO raw X/Y coordinates and ZERO room dimensions.
 */
export function resolveArenaInformationInput(state: GameState): ArenaInspectionResult {
  // Tier 1: Interactive Objects take top priority
  const interactive = inspectNearbyInteractiveObject(state);
  if (interactive) {
    return interactive;
  }

  // Tier 2 & 3: Modular domain inspector
  const domain = classifyArenaDomain(state.area);
  let domainResult: ArenaInspectionResult | null = null;

  switch (domain) {
    case 'ManorsvilleExterior':
      domainResult = inspectManorsvilleExterior(state);
      break;
    case 'RastaManor':
      domainResult = inspectRastaManor(state);
      break;
    case 'AdventureHouse':
      domainResult = inspectAdventureHouse(state);
      break;
    case 'AllisonsManor':
      domainResult = inspectAllisonsManor(state);
      break;
    case 'WandasWarpHouse':
    case 'MariasWarpCastle':
    case 'SelectorHouse':
    case 'PinkHouse':
      domainResult = inspectWarpHouses(state);
      break;
    case 'StoryBookAndCourses':
    case 'World1':
    case 'AIGenerated':
      domainResult = inspectCourseOrWorld(state);
      break;
  }

  if (domainResult) {
    return domainResult;
  }

  // Guaranteed architectural fallback via resolved wall profile (no coordinates/dimensions)
  const profile = resolveAreaWallProfile(state.area, state.level);
  const facing = normalizeCardinalDirection(state.direction);
  return {
    tier: 'wall_or_boundary',
    text: `You are facing the ${profile[facing]}.`,
  };
}
