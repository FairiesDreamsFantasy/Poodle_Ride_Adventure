import { GameState, getCSTTime } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { PlaceResolverGeneralEngine } from '../Resolver/Place';
import { SoundManager } from '@/src/System/Sound/SoundManager';
import { getWorld1BlueprintByArea } from '@/src/World/1/Progression';
import { CourseGraphEngine } from '../Computer_Science/Course_Graph';

/**
 * Ambient environmental sound logic (Engine/Audio/Ambient).
 */

interface SouthChimeAcousticProfile {
  /** Y-coordinate of the South wind chime acoustic emitter in area-local space (0 or negative = South). */
  sourceY: number;
  baseVolume: number;
  minVolume: number;
  refDistance: number;
  /** Optional doorway boost when aligned with central South opening. */
  doorwayBoostVolume?: number;
}

const SOUTH_CHIME_PROFILES: Readonly<Record<string, SouthChimeAcousticProfile>> = {
  Garden: { sourceY: 0, baseVolume: 0.055, minVolume: 0.006, refDistance: 500 },
  BackPorch: { sourceY: -180, baseVolume: 0.048, minVolume: 0.012, refDistance: 350 },
  MeditationHall: { sourceY: -250, baseVolume: 0.042, minVolume: 0.003, refDistance: 240, doorwayBoostVolume: 0.075 },
  MeditationHallLibrary: { sourceY: -300, baseVolume: 0.036, minVolume: 0.002, refDistance: 240 },
  Kitchen: { sourceY: -260, baseVolume: 0.028, minVolume: 0.003, refDistance: 320 },
  DishWasherArea: { sourceY: -500, baseVolume: 0.022, minVolume: 0.002, refDistance: 380 },
};

const DIRECTION_YAW_DEG: Readonly<Record<string, number>> = {
  North: 0,
  Northeast: 45,
  East: 90,
  Southeast: 135,
  South: 180,
  Southwest: 225,
  West: 270,
  Northwest: 315,
};

/**
 * Computes true 3D listener-relative stereo pan (panX, panY, panZ) and inverse-distance
 * acoustic attenuation for the South-aligned wind chimes.
 * World axes: +Y = North, -Y = South, +X = East, -X = West.
 * Web Audio panner axes: +X = listener right, -Z = listener forward, +Z = listener behind.
 */
export function computeSouthChimeSpatialParams(gameState: GameState): {
  x: number;
  y: number;
  z: number;
  volume: number;
} {
  const { area, gridX, gridY, rotation, direction } = gameState;
  const dims = PlaceResolverGeneralEngine.getDimensions(area);
  const profileKey = area.includes('MeditationHallLibrary') ? 'MeditationHallLibrary' : area;
  const profile = SOUTH_CHIME_PROFILES[profileKey];

  if (!profile) {
    return { x: 0, y: 0, z: -1, volume: getChimesVolume(gameState) };
  }

  const sourceX = dims.width / 2;
  const sourceY = profile.sourceY;
  const dx = sourceX - gridX;
  const dy = sourceY - gridY;
  const distance = Math.hypot(dx, dy);

  const yawDeg = Number.isFinite(rotation) ? rotation : (DIRECTION_YAW_DEG[direction] ?? 0);
  const theta = (yawDeg * Math.PI) / 180;
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);

  // Project world-space vector onto listener-local basis (right, forward)
  const localRight = dx * cosT - dy * sinT;
  const localForward = dx * sinT + dy * cosT;
  const norm = Math.max(1, distance);
  const panX = Math.max(-1, Math.min(1, localRight / norm));
  const panZ = Math.max(-1, Math.min(1, -localForward / norm));

  const doorHalfWidth = 10;
  const atCentralDoor = Math.abs(gridX - sourceX) <= doorHalfWidth;
  const effectiveBase =
    profile.doorwayBoostVolume !== undefined && atCentralDoor
      ? profile.doorwayBoostVolume
      : profile.baseVolume;

  const volume = Math.max(profile.minVolume, effectiveBase / (1 + distance / profile.refDistance));
  return { x: panX, y: 0, z: panZ, volume };
}

export function getChimesVolume(gameState: GameState): number {
  const { area, gridX, gridY } = gameState;
  const profileKey = area.includes('MeditationHallLibrary') ? 'MeditationHallLibrary' : area;
  const profile = SOUTH_CHIME_PROFILES[profileKey];

  if (profile) {
    const dims = PlaceResolverGeneralEngine.getDimensions(area);
    const sourceX = dims.width / 2;
    const distance = Math.hypot(sourceX - gridX, profile.sourceY - gridY);
    const atCentralDoor = Math.abs(gridX - sourceX) <= 10;
    const baseVolume =
      profile.doorwayBoostVolume !== undefined && atCentralDoor
        ? profile.doorwayBoostVolume
        : profile.baseVolume;
    return Math.max(profile.minVolume, baseVolume / (1 + distance / profile.refDistance));
  }

  const world1Bp = getWorld1BlueprintByArea(area);
  if (world1Bp) {
    if (world1Bp.arenaStyle === 'path-based') {
      const trackLen = CourseGraphEngine.getTrackLengthFeet(area) ?? world1Bp.lengthFeet;
      const distToGoal = Math.max(0, trackLen - (gameState.pathDistanceFeet ?? 0));
      return Math.max(0.004, 0.045 / (1 + distToGoal / 600));
    }
    const distToNorthGate = Math.max(0, world1Bp.height - gridY);
    return Math.max(0.005, 0.048 / (1 + distToNorthGate / 350));
  }

  return 0.05;
}

export function getStreetSoundParams(gameState: GameState): { volume: number; filterFreq: number } | null {
  const { area, gridY, direction } = gameState;
  const currentDims = PlaceResolverGeneralEngine.getDimensions(area);

  if (
    area === 'BackPorch' ||
    area === 'MiniBackPorch' ||
    area === 'Garden' ||
    area === 'MiniGarden' ||
    area === 'SimulatedGardenArea' ||
    area === 'GardenSpecificWarpRoom'
  ) {
    return null;
  }

  if (
    area === 'Street' ||
    area === 'Sidewalk' ||
    area === 'FrontPorch' ||
    area === 'MiniStreet' ||
    area === 'MiniSidewalk' ||
    area === 'MiniFrontPorch'
  ) {
    return { volume: 0.055, filterFreq: 400 };
  }

  if (area === 'TheGrandPlayground' || area === 'GrandBallroom' || area === 'Foyer') {
    const distanceToSource = Math.abs(currentDims.height - gridY);
    const baseVolume = 0.055 / (1 + distanceToSource / 500);
    const volume = Math.max(0, baseVolume);

    let filterFreq = 400;
    if (direction === 'South') {
      filterFreq = 220;
    }
    return { volume, filterFreq };
  }

  if (area === 'MeditationHallLibrary' || area.includes('MeditationHallLibrary')) {
    const distanceToSource = Math.abs(currentDims.height - gridY);
    const volume = 0.02 / (1 + distanceToSource / 300);
    return { volume: Math.max(0.001, volume), filterFreq: 200 };
  }

  return null;
}

export function triggerAmbientSounds(gameState: GameState, audio: SoundManager) {
  const { gridY, area } = gameState;
  const cstDate = getCSTTime();
  const hour = cstDate.getHours();
  const currentDims = PlaceResolverGeneralEngine.getDimensions(area);

  const streetParams = getStreetSoundParams(gameState);
  if (streetParams && streetParams.volume > 0) {
    audio.playAmbientStreet(0, 0, -1, streetParams.volume, streetParams.filterFreq);
  }

  if (area === 'Soca_Path') {
    if (Math.random() < 0.1) {
      audio.playWindInBushes(Math.random() * 2 - 1, 0, Math.random() * 2 - 1);
    }
  } else if (area.startsWith('Allisons') && area !== 'AllisonsPorch') {
    audio.playAmbientStreet(0, 0, 0);
  } else if (area === 'Garden') {
    const chime = computeSouthChimeSpatialParams(gameState);
    audio.playAmbientChimes(chime.x, chime.y, chime.z, chime.volume);
    audio.playAmbientGarden(0, 0, -1, 0.045);

    if (gridY < currentDims.height * 0.2) {
      audio.playRailwayRumble(chime.x, 0, chime.z);
    } else if (Math.random() < 0.25) {
      audio.playWindInBushes(Math.random() * 2 - 1, 0, Math.random() * 2 - 1);
    }
    if (hour >= 22 || hour < 6 || (hour === 6 && cstDate.getMinutes() < 30)) {
      if (Math.random() < 0.1) {
        audio.playOpossumHunt(Math.random() * 2 - 1, 0, Math.random() * 2 - 1);
      }
    }
  } else if (area === 'BackPorch') {
    if (Math.random() < 0.3) {
      audio.playAmbientGarden(0, 0, 0, 0.035);
    }
    if (Math.random() < 0.5) {
      const chime = computeSouthChimeSpatialParams(gameState);
      audio.playAmbientChimes(chime.x, chime.y, chime.z, chime.volume);
    }
    if (Math.random() < 0.2) {
      audio.playWindInBushes(Math.random() * 2 - 1, 0, Math.random() * 2 - 1);
    }
  } else if (area === 'FrontPorch' || area === 'Sidewalk' || area === 'Street') {
    if (Math.random() < 0.2) {
      audio.playWindInBushes(Math.random() * 2 - 1, 0, Math.random() * 2 - 1);
    }
    if (area === 'FrontPorch') {
      audio.playAmbientGarden(0, 0, 0, 0.02);
    }
  } else if (area === 'MeditationHallLibrary' || area.includes('MeditationHallLibrary')) {
    const isSouthArea = gridY <= currentDims.height * 0.6;
    const chimeProb = isSouthArea ? 0.35 : 0.15;

    if (Math.random() < chimeProb) {
      const chime = computeSouthChimeSpatialParams(gameState);
      audio.playAmbientChimes(chime.x, chime.y, chime.z, chime.volume);
    }
    if (Math.random() < 0.1) {
      audio.playWindInBushes(0, 0, 0);
    }

    const isNearEastArchway = gameState.gridX >= currentDims.width - 20 && gameState.gridY <= 20;
    const isFacingReverbDir = gameState.direction === 'South' || gameState.direction === 'West';

    if (isNearEastArchway && isFacingReverbDir) {
      if (Math.random() < 0.3) {
        audio.playArchwayReverb(1, 0, 0);
      }
    }
  } else if (area === 'MeditationHall') {
    const isSouthArea = gridY <= currentDims.height * 0.6;
    const chimeProb = isSouthArea ? 0.5 : 0.2;
    if (Math.random() < chimeProb) {
      const chime = computeSouthChimeSpatialParams(gameState);
      audio.playAmbientChimes(chime.x, chime.y, chime.z, chime.volume);
    }
  } else if (area === 'Kitchen' || area === 'DishWasherArea') {
    if (Math.random() < 0.3) {
      const chime = computeSouthChimeSpatialParams(gameState);
      audio.playAmbientChimes(chime.x, chime.y, chime.z, chime.volume);
    }
  } else if (area === 'AdventureHouseFoyer') {
    if (Math.random() < 0.4) {
      audio.playRockingGoat(0, 0, 0);
    }
  } else if (area === 'AdventureHouseTeaRoom') {
    if (Math.random() < 0.5) {
      audio.playRockingHorse(0, 0, 0);
    }
  } else if (area === 'AdventureHouseMusicRoom') {
    audio.playPianoMusic(0, 0, 0);
  } else if (area === 'AdventureHouseTrenchHallway') {
    if (Math.random() < 0.3) {
      audio.playBulldogBark(-1, 0, 0);
    }
    if (Math.random() < 0.3) {
      audio.playYellowPoodleBark(1, 0, 0);
    }
  } else if (area === 'PablotsFarm' || area === 'PablotsPonyField') {
    audio.playAmbientFarm(0, 0, 0);
  } else {
    const world1Bp = getWorld1BlueprintByArea(area);
    if (world1Bp) {
      const panX = Math.random() * 2 - 1;
      const panZ = Math.random() * 2 - 1;
      const chimeVol = getChimesVolume(gameState);

      switch (world1Bp.ambienceTheme) {
        case 'path_wind_bushes': {
          if (Math.random() < 0.38) {
            audio.playWindInBushes(panX, 0, panZ);
          }
          if (Math.random() < 0.25) {
            audio.playAmbientGarden(0, 0, -1, 0.032);
          }
          const bounds = CourseGraphEngine.getZoneBounds(area);
          if ((gameState.pathDistanceFeet ?? 0) >= bounds.goalZoneStart && Math.random() < 0.32) {
            audio.playAmbientChimes(0, 0, -1, chimeVol);
          }
          break;
        }
        case 'botanical_garden':
        case 'conservatory': {
          audio.playAmbientGarden(0, 0, 0, 0.046);
          if (Math.random() < 0.35) {
            audio.playWindInBushes(panX, 0, panZ);
          }
          if (Math.random() < 0.24) {
            audio.playAmbientChimes(0, 0, -1, chimeVol);
          }
          break;
        }
        case 'wind_courtyard':
        case 'meadow_breeze':
        case 'cypress_wind': {
          if (Math.random() < 0.42) {
            audio.playWindInBushes(panX, 0, panZ);
          }
          if (Math.random() < 0.28) {
            audio.playAmbientGarden(0, 0, -1, 0.036);
          }
          if (Math.random() < 0.22) {
            audio.playAmbientChimes(0, 0, -1, chimeVol);
          }
          break;
        }
        case 'water_plaza':
        case 'fountain_plaza':
        case 'mirror_courtyard': {
          if (Math.random() < 0.28) {
            audio.playWindInBushes(panX, 0, panZ);
          }
          if (Math.random() < 0.32) {
            audio.playAmbientChimes(0, 0, -1, chimeVol);
          }
          if (Math.random() < 0.2) {
            audio.playArchwayReverb(panX, 0, -1);
          }
          break;
        }
        case 'glass_chimes':
        case 'grand_finale': {
          if (Math.random() < 0.45) {
            audio.playAmbientChimes(0, 0, -1, chimeVol);
          }
          if (Math.random() < 0.24) {
            audio.playArchwayReverb(panX, 0, -1);
          }
          if (world1Bp.isOutdoor && Math.random() < 0.22) {
            audio.playWindInBushes(panX, 0, panZ);
          }
          break;
        }
      }
    }
  }
}
