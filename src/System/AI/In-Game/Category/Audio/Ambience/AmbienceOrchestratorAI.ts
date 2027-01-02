/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Audio/Ambience/AmbienceOrchestratorAI.ts
 *
 * Scientific Ambience Orchestrator (Category/Audio/Ambience).
 * Evaluates spatial emitters for:
 *  - North of Rasta-Manor street/sidewalk acoustics
 *  - North of Garden hanging wind chimes (and true spatial projection into Back Porch / Meditation Hall)
 *  - South barrier of Rasta-Manor's Garden running subterranean subway (NEVER Simulated Garden)
 *  - Nocturnal CST schedules & World 1 declarative theme matrix
 */

import { GameState, getCSTTime } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { SoundManager } from '@/src/System/Sound/SoundManager';
import { getWorld1BlueprintByArea } from '@/src/World/1/Progression';
import { CourseGraphEngine } from '@/src/System/Engine/Computer_Science/Course_Graph';
import {
  computeDirectionalEmitterSpatialParams,
  SpatialEmitterSolution,
} from './AmbienceSpatialAcousticsAI';
import {
  STREET_ISOLATED_AREAS,
  NORTH_STREET_ACOUSTIC_PROFILES,
  GARDEN_NORTH_CHIME_ACOUSTIC_PROFILES,
  GARDEN_SOUTH_SUBWAY_ACOUSTIC_PROFILES,
  AREA_AMBIENCE_PROFILES,
  WORLD_1_AMBIENCE_THEME_MATRIX,
  AmbienceLayerRule,
} from './AmbienceProfileRegistryAI';

function resolveProfileKey(area: string): string {
  if (area.includes('MeditationHallLibrary')) return 'MeditationHallLibrary';
  return area;
}

/**
 * Resolves true 3-D listener-relative spatial parameters for the Garden's North wind chimes.
 */
export function resolveGardenNorthChimeSpatialParams(gameState: GameState): {
  x: number;
  y: number;
  z: number;
  volume: number;
} {
  const key = resolveProfileKey(gameState.area);
  const profile = GARDEN_NORTH_CHIME_ACOUSTIC_PROFILES[key];
  if (!profile) {
    return { x: 0, y: 0, z: -1, volume: resolveChimesVolume(gameState) };
  }
  const sol = computeDirectionalEmitterSpatialParams(gameState, profile);
  return { x: sol.x, y: sol.y, z: sol.z, volume: sol.volume };
}

/** Backwards-compatible alias preserving legacy callers cleanly. */
export const resolveSouthChimeSpatialParams = resolveGardenNorthChimeSpatialParams;

/**
 * Resolves true 3-D listener-relative spatial parameters for the running subway
 * beneath Rasta-Manor's Garden South barrier (strictly null outside Garden).
 */
export function resolveGardenSouthSubwaySpatialParams(gameState: GameState): SpatialEmitterSolution | null {
  const profile = GARDEN_SOUTH_SUBWAY_ACOUSTIC_PROFILES[gameState.area];
  if (!profile) return null;
  const sol = computeDirectionalEmitterSpatialParams(gameState, profile);
  // Subway tracks run underground beneath the 40-foot South safety barrier (y = -0.55 below grade)
  return {
    ...sol,
    y: -0.55,
  };
}

/**
 * Resolves calibrated wind chime volume for Rasta-Manor Garden/Meditation Wing and World 1 levels.
 */
export function resolveChimesVolume(gameState: GameState): number {
  const key = resolveProfileKey(gameState.area);
  const profile = GARDEN_NORTH_CHIME_ACOUSTIC_PROFILES[key];
  if (profile) {
    return computeDirectionalEmitterSpatialParams(gameState, profile).volume;
  }

  const world1Bp = getWorld1BlueprintByArea(gameState.area);
  if (world1Bp) {
    if (world1Bp.arenaStyle === 'path-based') {
      const trackLen = CourseGraphEngine.getTrackLengthFeet(gameState.area) ?? world1Bp.lengthFeet;
      const distToGoal = Math.max(0, trackLen - (gameState.pathDistanceFeet ?? 0));
      return Math.max(0.004, 0.045 / (1 + distToGoal / 600));
    }
    const distToNorthGate = Math.max(0, world1Bp.height - gameState.gridY);
    return Math.max(0.005, 0.048 / (1 + distToNorthGate / 350));
  }

  return 0.05;
}

/**
 * Resolves true 3-D listener-relative North Street/Sidewalk acoustic parameters.
 * Strictly returns null in South-isolated sanctuary areas (Garden, BackPorch, etc.).
 */
export function resolveNorthStreetSoundParams(gameState: GameState): SpatialEmitterSolution | null {
  const { area } = gameState;
  if (STREET_ISOLATED_AREAS.has(area)) {
    return null;
  }

  const key = resolveProfileKey(area);
  const profile = NORTH_STREET_ACOUSTIC_PROFILES[key];
  if (!profile) {
    return null;
  }

  return computeDirectionalEmitterSpatialParams(gameState, profile);
}

function isNocturnalWindow(cstDate: Date): boolean {
  const hour = cstDate.getHours();
  return hour >= 22 || hour < 6 || (hour === 6 && cstDate.getMinutes() < 30);
}

function evaluateZoneCondition(
  rule: AmbienceLayerRule,
  gameState: GameState,
  dims: { width: number; height: number },
  cstDate: Date
): boolean {
  if (!rule.zoneCondition) return true;
  switch (rule.zoneCondition) {
    case 'south_edge_20pct':
      return gameState.gridY < dims.height * 0.2;
    case 'south_edge_35pct':
      return gameState.gridY < dims.height * 0.35;
    case 'near_east_archway_reverb': {
      const isNearEastArchway = gameState.gridX >= dims.width - 20 && gameState.gridY <= 20;
      const isFacingReverbDir = gameState.direction === 'South' || gameState.direction === 'West';
      return isNearEastArchway && isFacingReverbDir;
    }
    case 'nocturnal_cst':
      return isNocturnalWindow(cstDate);
    default:
      return true;
  }
}

/**
 * Executes declarative, zero-hardcode environmental ambience orchestration for ANY area.
 */
export function orchestrateAreaAmbience(gameState: GameState, audio: SoundManager): void {
  const { area, gridY } = gameState;
  const cstDate = getCSTTime();
  const dims = PlaceResolverGeneralEngine.getDimensions(area);

  // 1. North-of-Rasta-Manor Spatial Street/Sidewalk Acoustic Emitter
  const streetSol = resolveNorthStreetSoundParams(gameState);
  if (streetSol && streetSol.volume > 0) {
    audio.playAmbientStreet(streetSol.x, streetSol.y, streetSol.z, streetSol.volume, streetSol.filterFreq);
  }

  // 2. Declarative Area Profile Dispatch
  const profileKey = resolveProfileKey(area);
  const areaProfile = AREA_AMBIENCE_PROFILES[profileKey];

  if (areaProfile) {
    const isSouthZone = gridY <= dims.height * 0.6;
    const chimeSol = GARDEN_NORTH_CHIME_ACOUSTIC_PROFILES[profileKey]
      ? resolveGardenNorthChimeSpatialParams(gameState)
      : null;
    const subwaySol = GARDEN_SOUTH_SUBWAY_ACOUSTIC_PROFILES[profileKey]
      ? resolveGardenSouthSubwaySpatialParams(gameState)
      : null;

    for (const rule of areaProfile.layers) {
      if (!evaluateZoneCondition(rule, gameState, dims, cstDate)) continue;

      let prob =
        isSouthZone && rule.southZoneProbability !== undefined
          ? rule.southZoneProbability
          : rule.probability;

      // Subway service runs day & night beneath the Garden South barrier (slightly more frequent in daytime)
      if (rule.kind === 'subway_pass' && isNocturnalWindow(cstDate)) {
        prob *= 0.62;
      }

      if (prob < 1.0 && Math.random() >= prob) continue;

      let px = 0;
      let py = 0;
      let pz = 0;
      if (rule.spatial === 'random') {
        px = Math.random() * 2 - 1;
        pz = Math.random() * 2 - 1;
      } else if (rule.spatial === 'emitter') {
        if ((rule.kind === 'railway_rumble' || rule.kind === 'subway_pass') && subwaySol) {
          px = subwaySol.x;
          py = subwaySol.y;
          pz = subwaySol.z;
        } else if (chimeSol) {
          px = chimeSol.x;
          py = chimeSol.y;
          pz = chimeSol.z;
        }
      } else if (rule.fixedPan) {
        [px, py, pz] = rule.fixedPan;
      }

      switch (rule.kind) {
        case 'wind_in_bushes':
          // Avoid masking the underground subway when standing right at the Garden South barrier
          if (area === 'Garden' && gridY < dims.height * 0.2) break;
          audio.playWindInBushes(px, py, pz);
          break;
        case 'ambient_garden':
          audio.playAmbientGarden(px, py, pz, rule.volume ?? 0.035);
          break;
        case 'garden_north_chimes':
        case 'south_chimes':
          if (chimeSol) {
            audio.playAmbientChimes(chimeSol.x, chimeSol.y, chimeSol.z, chimeSol.volume);
          }
          break;
        case 'railway_rumble':
          if (subwaySol) {
            audio.playRailwayRumble(subwaySol.x, subwaySol.y, subwaySol.z, subwaySol.volume * 0.65, subwaySol.filterFreq);
          } else {
            audio.playRailwayRumble(px, -0.5, pz);
          }
          break;
        case 'subway_pass':
          if (subwaySol) {
            const intensity = Math.max(0.25, Math.min(1.25, subwaySol.volume / 0.14));
            audio.playSubwayPass(subwaySol.x, subwaySol.y, subwaySol.z, intensity, subwaySol.filterFreq);
          }
          break;
        case 'opossum_hunt':
          audio.playOpossumHunt(px, py, pz);
          break;
        case 'archway_reverb':
          audio.playArchwayReverb(px, py, pz);
          break;
        case 'ambient_street':
          audio.playAmbientStreet(px, py, pz);
          break;
        case 'ambient_farm':
          audio.playAmbientFarm(px, py, pz);
          break;
        case 'rocking_goat':
          audio.playRockingGoat(px, py, pz);
          break;
        case 'rocking_horse':
          audio.playRockingHorse(px, py, pz);
          break;
        case 'piano_music':
          audio.playPianoMusic(px, py, pz);
          break;
        case 'bulldog_bark':
          audio.playBulldogBark(px, py, pz);
          break;
        case 'yellow_poodle_bark':
          audio.playYellowPoodleBark(px, py, pz);
          break;
      }
    }
    return;
  }

  // 3. Allison's Manor interior rooms have no outdoor street ambience fallback.
  if (area.startsWith('Allisons') && area !== 'AllisonsPorch') {
    return;
  }

  // 4. World 1 Declarative Theme Matrix
  const world1Bp = getWorld1BlueprintByArea(area);
  if (world1Bp) {
    const themeRule = WORLD_1_AMBIENCE_THEME_MATRIX[world1Bp.ambienceTheme];
    if (!themeRule) return;

    const panX = Math.random() * 2 - 1;
    const panZ = Math.random() * 2 - 1;
    const chimeVol = resolveChimesVolume(gameState);

    if (
      themeRule.windProb &&
      (!themeRule.windRequiresOutdoor || world1Bp.isOutdoor) &&
      Math.random() < themeRule.windProb
    ) {
      audio.playWindInBushes(panX, 0, panZ);
    }

    if (themeRule.gardenProb && (themeRule.gardenProb >= 1 || Math.random() < themeRule.gardenProb)) {
      audio.playAmbientGarden(0, 0, -1, themeRule.gardenVol ?? 0.036);
    }

    if (themeRule.chimesProb) {
      let allowChime = true;
      if (themeRule.chimesOnlyInGoalZone) {
        const bounds = CourseGraphEngine.getZoneBounds(area);
        allowChime = (gameState.pathDistanceFeet ?? 0) >= bounds.goalZoneStart;
      }
      if (allowChime && Math.random() < themeRule.chimesProb) {
        audio.playAmbientChimes(0, 0, -1, chimeVol);
      }
    }

    if (themeRule.archwayProb && Math.random() < themeRule.archwayProb) {
      audio.playArchwayReverb(panX, 0, -1);
    }
  }
}
