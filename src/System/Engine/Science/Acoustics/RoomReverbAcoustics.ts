/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * RoomReverbAcoustics — Geometry-Driven Eyring-Norris-Knudsen RT60,
 * Helmholtz Cavity Resonance, and Dynamic Architectural Acoustic Solver.
 *
 * Eliminates the legacy hardcoded EXACT_AREA_REVERB_MAP and hardcoded 18000 m^3 / 5400 m^2
 * room dimensions. Every indoor and outdoor area's reverb profile is computed dynamically
 * from its actual physical dimensions (width x length x ceiling height), floor & substrate
 * sound absorption alpha (from SurfaceImpactResonance), architectural boundary materials,
 * and open-sky outdoor physics — while preserving all intentional Meditation/Archway/Porch
 * dry-echo rules for authentic crafted poodle bark echoes.
 */

import { AcousticStabilizer } from './AcousticStabilizer';
import { WavePropagationPhysics } from './WavePropagationPhysics';
import { SurfaceImpactResonance, FEET_TO_METERS } from './SurfaceImpactResonance';
import {
  ReverbProfile,
  ArchitecturalAcousticCavity,
  deriveReverbProfileFromPhysics,
} from './ReverbProfiles';

export interface ArenaRoomAcousticSpec {
  id: string;
  volumeM3: number;
  surfaceAreaM2: number;
  meanAbsorptionAlpha: number;
  rt60Seconds: number;
  recommendedWetness: number;
  earlyDelayMs: readonly [number, number, number, number];
  reverbProfile: ReverbProfile;
  disableInternalEcho: boolean;
  internalReverbEnabled: boolean;
}

export interface DynamicArenaAcousticInput {
  isOutdoor?: boolean;
  surfaceId?: string;
  substrateSurfaceId?: string;
  substrateCoupling?: number;
  widthFeet?: number;
  heightFeet?: number;
  ceilingHeightFeet?: number;
}

/**
 * Protected artistic echo/dry-zone rules (Preserved from Rasta-Manor specifications):
 * - Dry transition archways, porches, and meditation chambers disable wet room wash
 *   so native crafted bark echoes (120/250ms Anninne-Amelia, 150/300ms Abigay/Dymond/Abigail)
 *   stay crystal-clear and deliberate.
 */
const ECHO_ON_OVERRIDE_AREAS: ReadonlySet<string> = new Set([
  'MeditationHall',
  'MeditationHallToBackPorchDoorway',
  'SimulatedGardenAreaToMeditationHallDoorway',
  'MeditationHallToSimulatedGardenDoorway',
  'RuggedPlayFieldToFloorArchway',
  'GrandPlaygroundToFloorFoyerArchway',
  'SkyFoyerToPlaygroundPerimeterArchway',
  'RuggedPlayfieldToSimulatedGardenArchway',
]);

const INTERNAL_REVERB_ENABLED_AREAS: ReadonlySet<string> = new Set([
  'GymToArcadeArch',
  'WestCommunalNarrowGymArch',
]);

const MEDITATION_SUPPRESSED_AREAS: ReadonlySet<string> = new Set([
  'MeditationHall',
  'MeditationHallLibraryArch',
  'MeditationHallLibrary',
]);

function isDryArchitecturalThreshold(areaId: string): boolean {
  const key = (areaId || '').toLowerCase();
  if (key.includes('meditationhall')) return true;
  if (key.includes('porch')) return true;
  if (key.includes('archway') || key.includes('doorway')) return true;
  if (areaId === 'GymToArcadeArch' || areaId === 'WestCommunalNarrowGymArch') return true;
  return false;
}

function inferArchitecturalCavity(
  areaId: string,
  options: DynamicArenaAcousticInput = {}
): ArchitecturalAcousticCavity {
  const key = (areaId || 'Foyer').toLowerCase();
  const isOutdoor = Boolean(options.isOutdoor);

  // Resolve real floor absorption directly from constitutive material physics (including layered rugs/carpets)
  const floorProfile = options.substrateSurfaceId
    ? SurfaceImpactResonance.getLayeredProfile(
        options.surfaceId || 'hardwood',
        options.substrateSurfaceId,
        options.substrateCoupling ?? 0.24
      )
    : SurfaceImpactResonance.getProfile(options.surfaceId || (isOutdoor ? 'grass' : 'hardwood'));

  const floorAlpha = floorProfile.acousticAbsorption;

  // Convert real arena dimensions (feet -> meters). If omitted, derive physically from area topology.
  const defaultWidthFt = key.includes('hallway') || key.includes('tunnel') || key.includes('ramp') ? 24 : 200;
  const defaultLengthFt = key.includes('path') || key.includes('street') || key.includes('cave') ? 800 : 200;
  const widthM = Math.max(2.0, (options.widthFeet ?? defaultWidthFt) * FEET_TO_METERS);
  const lengthM = Math.max(2.0, (options.heightFeet ?? defaultLengthFt) * FEET_TO_METERS);

  // Dry thresholds (Porches, Archways, Doorways, Meditation Hall) -> enclosureFactor = 0 (pure dry physics)
  if (isDryArchitecturalThreshold(areaId)) {
    return {
      name: `${areaId || 'Threshold'} Dry Acoustics`,
      lengthM,
      widthM,
      heightM: (options.ceilingHeightFeet ?? 18) * FEET_TO_METERS,
      floorAlpha,
      wallAlpha: 0.99,
      ceilingAlpha: 0.995,
      enclosureFactor: 0,
      disableInternalEcho: false,
    };
  }

  // Outdoor architectural / natural acoustic boundaries (open sky ceilingAlpha = 0.995)
  if (isOutdoor) {
    const isUrbanCanyon =
      key.includes('street') ||
      key.includes('sidewalk') ||
      key.includes('suburb') ||
      key.includes('overpass') ||
      key.includes('alley') ||
      key.includes('do_you_remember_this') ||
      key.includes('futuristic');
    const isMountain = key.includes('mountain') || key.includes('canyon') || key.includes('cliff');
    const isParking = key.includes('parking');

    if (isParking) {
      return {
        name: `${areaId} Open Concrete Deck`,
        lengthM,
        widthM,
        heightM: (options.ceilingHeightFeet ?? 14) * FEET_TO_METERS,
        floorAlpha,
        wallAlpha: SurfaceImpactResonance.getProfile('concrete').acousticAbsorption + 0.04,
        ceilingAlpha: SurfaceImpactResonance.getProfile('concrete').acousticAbsorption + 0.02,
        enclosureFactor: 0.85,
      };
    }

    if (isMountain) {
      return {
        name: `${areaId} Alpine Reflection`,
        lengthM,
        widthM,
        heightM: 32,
        floorAlpha,
        wallAlpha: SurfaceImpactResonance.getProfile('granite').acousticAbsorption + 0.08,
        ceilingAlpha: 0.995,
        enclosureFactor: 0.44,
        effectiveReflectionSpanM: Math.min(180, Math.max(85, Math.min(lengthM, widthM) * 0.65)),
        atmosphere: { tempCelsius: 12, relativeHumidityPercent: 42 },
      };
    }

    if (isUrbanCanyon) {
      const isAlley = key.includes('alley');
      return {
        name: `${areaId} Urban Exterior`,
        lengthM,
        widthM,
        heightM: isAlley ? 12 : 16,
        floorAlpha,
        wallAlpha: SurfaceImpactResonance.getProfile('brick').acousticAbsorption + (isAlley ? 0.03 : 0.14),
        ceilingAlpha: 0.995,
        enclosureFactor: isAlley ? 0.64 : 0.48,
        effectiveReflectionSpanM: Math.max(18, Math.min(62, widthM * 2.2)),
      };
    }

    // Natural outdoor gardens, fields, farms, forest paths, storybook outdoor courses
    return {
      name: `${areaId} Open Natural Field`,
      lengthM,
      widthM,
      heightM: 18,
      floorAlpha,
      wallAlpha: 0.60, // foliage / treeline diffuse absorption
      ceilingAlpha: 0.995, // open sky
      enclosureFactor: 0.30,
      effectiveReflectionSpanM: Math.max(24, Math.min(68, Math.sqrt(lengthM * widthM) * 0.35)),
    };
  }

  // Indoor architectural spaces: derive ceiling height & wall/ceiling absorption from structure
  const isCaveOrTunnel = key.includes('cave') || key.includes('tunnel');
  const isStoneVault =
    key.includes('cellar') ||
    key.includes('boiler') ||
    key.includes('kitchen') ||
    key.includes('dishwasher') ||
    key.includes('castle') ||
    key.includes('recycling');
  const isGrandVaultedHall =
    key.includes('ballroom') ||
    key.includes('barn') ||
    key.includes('hanger') ||
    key.includes('gym') ||
    key.includes('arcade') ||
    key.includes('playground') ||
    key.includes('dining') ||
    key.includes('foyer') ||
    key.includes('selector') ||
    key.includes('2ndfloor') ||
    key.includes('3rdfloor') ||
    key.includes('mezzanine') ||
    key.includes('simulatedgarden');
  const isCorridor = key.includes('hallway') || key.includes('ramp') || key.includes('tarsis');

  const ceilingFeet =
    options.ceilingHeightFeet ??
    (isCaveOrTunnel
      ? 42
      : key.includes('ballroom') || key.includes('barn') || key.includes('hanger') || key.includes('grandgym')
      ? 55
      : isGrandVaultedHall
      ? 45 // Rasta-Manor canonical vaulted ceiling (45 ft)
      : isStoneVault
      ? 26
      : isCorridor
      ? 16
      : 18);

  const heightM = Math.max(3.0, ceilingFeet * FEET_TO_METERS);

  // Wall & ceiling acoustic absorption derived from physical structural material
  const wallAlpha = isCaveOrTunnel
    ? SurfaceImpactResonance.getProfile('stone').acousticAbsorption
    : isStoneVault
    ? SurfaceImpactResonance.getProfile('stone').acousticAbsorption + 0.015
    : key.includes('barn') || key.includes('wood') || key.includes('livingquarters')
    ? SurfaceImpactResonance.getProfile('wood').acousticAbsorption + 0.06
    : key.includes('library') || key.includes('tea') || key.includes('store') || key.includes('restaurant')
    ? 0.24 // furnishings, books, textiles
    : 0.11; // plastered / stone manor walls

  const ceilingAlpha = isCaveOrTunnel
    ? SurfaceImpactResonance.getProfile('stone').acousticAbsorption + 0.01
    : isStoneVault
    ? SurfaceImpactResonance.getProfile('concrete').acousticAbsorption + 0.02
    : isGrandVaultedHall
    ? 0.14
    : 0.18;

  // Dense enclosed indoor spaces suppress redundant synthetic dry echoes in favor of true RT60 reverb
  const suppressDryEcho =
    isCaveOrTunnel ||
    isGrandVaultedHall ||
    isCorridor ||
    key.includes('foyer') ||
    key.includes('selector') ||
    key.includes('warp') ||
    key.includes('tea') ||
    key.includes('gym');

  return {
    name: `${areaId || 'Indoor'} Eyring-Norris`,
    lengthM,
    widthM,
    heightM,
    floorAlpha,
    wallAlpha,
    ceilingAlpha,
    enclosureFactor: isCaveOrTunnel ? 1.0 : isStoneVault || isGrandVaultedHall ? 0.96 : 0.88,
    disableInternalEcho: suppressDryEcho,
    atmosphere: isCaveOrTunnel
      ? { tempCelsius: 13, relativeHumidityPercent: 80 }
      : { tempCelsius: 20, relativeHumidityPercent: 50 },
  };
}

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
    meanAbsorptionAlpha: number,
    airAttenuationNeperPerM: number = 0.0004
  ): number {
    const v = Math.max(1.0, AcousticStabilizer.sanitizeFinite(volumeM3, 100));
    const s = Math.max(1.0, AcousticStabilizer.sanitizeFinite(surfaceAreaM2, 100));
    const alpha = AcousticStabilizer.clampFinite(meanAbsorptionAlpha, 0.01, 0.99, 0.25);
    const m = Math.max(0, AcousticStabilizer.sanitizeFinite(airAttenuationNeperPerM, 0));
    const denom = -s * Math.log(1.0 - alpha) + 4.0 * m * v;
    if (denom <= 1e-6) return 0.5;
    return AcousticStabilizer.clampFinite((0.161 * v) / denom, 0.08, 8.0, 0.5);
  }

  public static isMeditationArea(areaId: string): boolean {
    return MEDITATION_SUPPRESSED_AREAS.has(areaId);
  }

  public static isInternalReverbEnabled(areaId: string): boolean {
    const isSpecificMeditation = this.isMeditationArea(areaId);
    return (
      (areaId.includes('Library') || INTERNAL_REVERB_ENABLED_AREAS.has(areaId)) &&
      areaId !== 'GrandBallroom' &&
      !isSpecificMeditation
    );
  }

  public static resolveEchoState(areaId: string, baseDisableInternalEcho: boolean): boolean {
    if (
      areaId === 'MeditationHallLibrary' ||
      areaId === 'MeditationHallLibraryArch' ||
      areaId === 'MeditationHallLibraryToLobbyArch'
    ) {
      return true;
    }
    if (ECHO_ON_OVERRIDE_AREAS.has(areaId)) {
      return false;
    }
    if (areaId.includes('MeditationHall') || areaId.includes('Library')) {
      return true;
    }
    return baseDisableInternalEcho;
  }

  public static resolveArenaSpec(
    areaId: string,
    options?: DynamicArenaAcousticInput
  ): ArenaRoomAcousticSpec {
    const cavity = inferArchitecturalCavity(areaId, options);
    const derived = deriveReverbProfileFromPhysics(cavity);
    const disableInternalEcho = this.resolveEchoState(
      areaId,
      Boolean(derived.reverbProfile.disableInternalEcho)
    );
    const internalReverbEnabled = this.isInternalReverbEnabled(areaId);

    return {
      id: areaId || 'Foyer',
      volumeM3: derived.volumeM3,
      surfaceAreaM2: derived.surfaceAreaM2,
      meanAbsorptionAlpha: derived.meanAbsorptionAlpha,
      rt60Seconds: derived.rt60Seconds,
      recommendedWetness: derived.reverbProfile.gain,
      earlyDelayMs: derived.earlyDelayMs,
      reverbProfile: {
        ...derived.reverbProfile,
        disableInternalEcho,
      },
      disableInternalEcho,
      internalReverbEnabled,
    };
  }
}
