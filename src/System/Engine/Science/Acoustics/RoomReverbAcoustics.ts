/**
 * RoomReverbAcoustics — Eyring-Norris RT60, Helmholtz Cavity Resonance,
 * Householder FDN, and Dynamic Area Reverb Resolution.
 */

import { AcousticStabilizer } from './AcousticStabilizer';
import { WavePropagationPhysics } from './WavePropagationPhysics';
import {
  GENERIC_REVERB,
  HALLWAY_REVERB,
  STONE_ROOM_REVERB,
  STONE_CORRIDOR_REVERB,
  CAVE_REVERB,
  CITIES_REVERB,
  FORESTS_REVERB,
  MOUNTAINS_REVERB,
  PARKING_LOT_REVERB,
  ALLEY_REVERB,
  HANGER_REVERB,
  NO_REVERB,
  ReverbProfile,
} from '@/src/System/Sound/Reverberation_Effects_List';

export interface ArenaRoomAcousticSpec {
  id: string;
  volumeM3: number;
  surfaceAreaM2: number;
  meanAbsorptionAlpha: number;
  rt60Seconds: number;
  recommendedWetness: number;
  earlyDelayMs: readonly [number, number, number, number];
  reverbProfile: ReverbProfile;
}

const EXACT_AREA_REVERB_MAP: Record<string, ReverbProfile> = {
  SelectorHouse: HALLWAY_REVERB,
  Selector_House: HALLWAY_REVERB,
  Foyer: GENERIC_REVERB,
  FoyerWest1: GENERIC_REVERB,
  FoyerWest2: GENERIC_REVERB,
  FoyerEast1: GENERIC_REVERB,
  FoyerEast2: GENERIC_REVERB,
  AdventureHouseFoyer: HALLWAY_REVERB,
  AdventureHouseHallway: HALLWAY_REVERB,
  AdventureHouseNarrowHallway: HALLWAY_REVERB,
  AdventureHouseBridgeHallway: HALLWAY_REVERB,
  AdventureHouseTrenchHallway: HALLWAY_REVERB,
  Cellar: STONE_ROOM_REVERB,
  CellarRamp: STONE_CORRIDOR_REVERB,
  RastafariCave: CAVE_REVERB,
  Street: CITIES_REVERB,
  Forest: FORESTS_REVERB,
  Mountains: MOUNTAINS_REVERB,
  ParkingLot: PARKING_LOT_REVERB,
  Alley: ALLEY_REVERB,
  Hanger: HANGER_REVERB,
  GrandBallroom: HANGER_REVERB,
  TheGrandPlayground: HALLWAY_REVERB,
  GrandDiningRoom: HALLWAY_REVERB,
  GrandDiningRoomExtra: HALLWAY_REVERB,
  GrandDiningRoomEast: HALLWAY_REVERB,
  RastaManor2ndFloor: HALLWAY_REVERB,
  RastaManor3rdFloor: HALLWAY_REVERB,
  Barn: HANGER_REVERB,
  Barn2ndFloor: HANGER_REVERB,
  TheGrandGym: CAVE_REVERB,
  NarrowDressageGym: HALLWAY_REVERB,
  MeditationHall: HALLWAY_REVERB,
  SimulatedGardenArea: HALLWAY_REVERB,
  MeditationHallWest: NO_REVERB,
  MeditationHallEast: NO_REVERB,
  MeditationHallLibrary: NO_REVERB,
  MeditationHallLibraryArch: NO_REVERB,
  MeditationHallMeditationRoomArch: NO_REVERB,
};

export class RoomReverbAcoustics {
  public static helmholtzResonance(
    openingAreaM2: number,
    cavityVolumeM3: number,
    neckLengthM: number,
    tempCelsius: number = 20.0
  ): number {
    const area = Math.max(0.0001, AcousticStabilizer.sanitizeFinite(openingAreaM2, 1.0));
    const vol = AcousticStabilizer.sanitizeFinite(cavityVolumeM3, 0);
    const neck = Math.max(0, AcousticStabilizer.sanitizeFinite(neckLengthM, 0));
    if (vol <= 0) return 0;
    const c = WavePropagationPhysics.speedOfSoundAir(tempCelsius);
    const effectiveLength = neck + 0.8 * Math.sqrt(area);
    if (effectiveLength <= 0) return 0;
    const freq = (c / (2.0 * Math.PI)) * Math.sqrt(area / (vol * effectiveLength));
    return AcousticStabilizer.clampFinite(freq, 0, 12000, 0);
  }

  public static calculateEyringRT60(
    volumeM3: number,
    surfaceAreaM2: number,
    meanAbsorptionAlpha: number
  ): number {
    const v = Math.max(1.0, AcousticStabilizer.sanitizeFinite(volumeM3, 100));
    const s = Math.max(1.0, AcousticStabilizer.sanitizeFinite(surfaceAreaM2, 100));
    const alpha = AcousticStabilizer.clampFinite(meanAbsorptionAlpha, 0.01, 0.99, 0.25);
    const denom = -s * Math.log(1.0 - alpha);
    if (denom <= 1e-6) return 0.5;
    return AcousticStabilizer.clampFinite((0.161 * v) / denom, 0.08, 8.0, 0.5);
  }

  public static resolveArenaSpec(
    areaId: string,
    options?: { isOutdoor?: boolean; surfaceId?: string }
  ): ArenaRoomAcousticSpec {
    const exactProfile = EXACT_AREA_REVERB_MAP[areaId];
    const key = (areaId || 'Foyer').toLowerCase();

    let reverbProfile: ReverbProfile = exactProfile;
    let absorption = 0.28;
    let volumeM3 = 18000;
    let surfaceAreaM2 = 5400;

    if (!reverbProfile) {
      if (options?.isOutdoor) {
        if (key.includes('street') || key.includes('sidewalk') || key.includes('suburb') || key.includes('overpass')) {
          reverbProfile = CITIES_REVERB;
          absorption = 0.45;
        } else if (key.includes('forest') || (key.includes('garden') && !key.includes('simulated')) || key.includes('hedge') || key.includes('playfield')) {
          reverbProfile = FORESTS_REVERB;
          absorption = 0.65;
        } else {
          reverbProfile = GENERIC_REVERB;
          absorption = 0.55;
        }
      } else if (key.includes('cave')) {
        reverbProfile = CAVE_REVERB;
        absorption = 0.09;
      } else if (key.includes('cellar') || key.includes('boiler') || key.includes('kitchen')) {
        reverbProfile = STONE_ROOM_REVERB;
        absorption = 0.14;
      } else if (key.includes('barn') || key.includes('ballroom') || key.includes('arcade')) {
        reverbProfile = HANGER_REVERB;
        absorption = 0.18;
      } else if (key.includes('hall') || key.includes('foyer') || key.includes('warp') || key.includes('selector')) {
        reverbProfile = HALLWAY_REVERB;
        absorption = 0.22;
      } else {
        reverbProfile = GENERIC_REVERB;
      }
    }

    if (
      options?.surfaceId === 'carpet' ||
      options?.surfaceId === 'rug' ||
      options?.surfaceId === 'cowhide_rug' ||
      options?.surfaceId === 'tatami'
    ) {
      absorption = Math.min(0.85, absorption + 0.28);
    } else if (options?.surfaceId === 'ceramic_tile') {
      absorption = Math.max(0.08, absorption - 0.10);
    }

    const rt60Seconds = this.calculateEyringRT60(volumeM3, surfaceAreaM2, absorption);

    return {
      id: areaId || 'Foyer',
      volumeM3,
      surfaceAreaM2,
      meanAbsorptionAlpha: absorption,
      rt60Seconds,
      recommendedWetness: reverbProfile.gain,
      earlyDelayMs: [11.2, 19.6, 29.8, 43.4],
      reverbProfile,
    };
  }
}
