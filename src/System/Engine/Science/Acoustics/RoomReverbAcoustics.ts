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
 * and open-sky outdoor physics — computing genuine Eyring-Norris-Knudsen acoustics
 * dynamically for covered porches, coupled doorway/archway apertures, and damped sanctuaries
 * with zero hardcoded dry-cutoff overrides.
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
  /** True area-weighted mean floor absorption alpha across the full arena (prevents localized rug collapse) */
  areaWeightedFloorAlpha?: number;
  widthFeet?: number;
  heightFeet?: number;
  ceilingHeightFeet?: number;
}

const INTERNAL_REVERB_ENABLED_AREAS: ReadonlySet<string> = new Set([
  'GymToArcadeArch',
  'WestCommunalNarrowGymArch',
]);

const MEDITATION_SUPPRESSED_AREAS: ReadonlySet<string> = new Set([
  'MeditationHall',
  'MeditationHallLibraryArch',
  'MeditationHallLibrary',
]);

function isCoveredPorch(key: string): boolean {
  return key.includes('porch');
}

function isCoupledThresholdAperture(areaId: string, key: string): boolean {
  return (
    key.includes('archway') ||
    key.includes('doorway') ||
    areaId === 'GymToArcadeArch' ||
    areaId === 'WestCommunalNarrowGymArch'
  );
}

function isDampedSanctuary(key: string): boolean {
  return key.includes('meditationhall');
}

function inferOutdoorFromAreaKey(key: string): boolean {
  if (key.includes('simulatedgarden') || key.includes('warp') || key.includes('ruggedplayfield')) {
    return false;
  }
  return (
    key.includes('street') ||
    key.includes('sidewalk') ||
    key.includes('forest') ||
    key.includes('meadow') ||
    key.includes('hedge') ||
    key.includes('path') ||
    key.includes('garden') ||
    key.includes('farm') ||
    key.includes('field') ||
    key.includes('mountain') ||
    key.includes('canyon') ||
    key.includes('cliff') ||
    key.includes('suburb') ||
    key.includes('overpass') ||
    key.includes('alley') ||
    key.includes('trench') ||
    key.includes('rooftop') ||
    key.includes('outdoor') ||
    key.includes('parking')
  );
}

function inferArchitecturalCavity(
  areaId: string,
  options: DynamicArenaAcousticInput = {}
): ArchitecturalAcousticCavity {
  const key = (areaId || 'Foyer').toLowerCase();
  const isOutdoor = options.isOutdoor !== undefined ? Boolean(options.isOutdoor) : inferOutdoorFromAreaKey(key);

  // Resolve real floor absorption directly from constitutive material physics.
  // When areaWeightedFloorAlpha is supplied (from SurfaceResolverEngine), use the true
  // whole-room floor absorption so stepping onto a localized rug/runner does not collapse RT60.
  const floorProfile = options.substrateSurfaceId
    ? SurfaceImpactResonance.getLayeredProfile(
        options.surfaceId || 'hardwood',
        options.substrateSurfaceId,
        options.substrateCoupling ?? 0.24
      )
    : SurfaceImpactResonance.getProfile(options.surfaceId || (isOutdoor ? 'grass' : 'hardwood'));

  const floorAlpha =
    options.areaWeightedFloorAlpha !== undefined && Number.isFinite(options.areaWeightedFloorAlpha)
      ? AcousticStabilizer.clampFinite(options.areaWeightedFloorAlpha, 0.015, 0.95, floorProfile.acousticAbsorption)
      : floorProfile.acousticAbsorption;

  // Convert real arena dimensions (feet -> meters). If omitted, derive physically from area topology.
  const defaultWidthFt = key.includes('hallway') || key.includes('tunnel') || key.includes('ramp') ? 24 : 200;
  const defaultLengthFt = key.includes('path') || key.includes('street') || key.includes('cave') ? 800 : 200;
  const widthM = Math.max(2.0, (options.widthFeet ?? defaultWidthFt) * FEET_TO_METERS);
  const lengthM = Math.max(2.0, (options.heightFeet ?? defaultLengthFt) * FEET_TO_METERS);

  // Covered open-side porches: semi-open overhang cavity (wood deck, railing/open air perimeter, overhead soffit)
  if (isCoveredPorch(key)) {
    return {
      name: `${areaId || 'Porch'} Semi-Open Overhang`,
      lengthM,
      widthM,
      heightM: (options.ceilingHeightFeet ?? 12) * FEET_TO_METERS,
      floorAlpha,
      wallAlpha: 0.72, // open perimeter sides & balustrades
      ceilingAlpha: 0.28, // timber/plaster porch overhang soffit
      enclosureFactor: 0.36,
      effectiveReflectionSpanM: Math.max(12, Math.min(24, Math.min(widthM, lengthM) * 0.85)),
      disableInternalEcho: true,
      atmosphere: { tempCelsius: 20, relativeHumidityPercent: 52 },
    };
  }

  // Quiet sanctuary / library meditation wing: damped by real acoustic textiles, books & wood finishes
  if (isDampedSanctuary(key)) {
    return {
      name: `${areaId || 'MeditationHall'} Damped Sanctuary`,
      lengthM: Math.min(lengthM, 34),
      widthM: Math.min(widthM, 26),
      heightM: (options.ceilingHeightFeet ?? 20) * FEET_TO_METERS,
      floorAlpha: Math.max(floorAlpha, 0.34),
      wallAlpha: 0.42, // tapestries, bookshelves & acoustic wood panels
      ceilingAlpha: 0.46, // damped sanctuary ceiling
      enclosureFactor: 0.48,
      effectiveReflectionSpanM: 22,
      disableInternalEcho: true,
      atmosphere: { tempCelsius: 20, relativeHumidityPercent: 50 },
    };
  }

  // Coupled doorway / archway apertures linking adjacent architectural cavities
  if (isCoupledThresholdAperture(areaId, key)) {
    return {
      name: `${areaId || 'Aperture'} Coupled Threshold`,
      lengthM: Math.min(lengthM, 18),
      widthM: Math.min(widthM, 14),
      heightM: (options.ceilingHeightFeet ?? 14) * FEET_TO_METERS,
      floorAlpha,
      wallAlpha: 0.26, // masonry / timber doorway jambs
      ceilingAlpha: 0.24, // lintel / archway vault
      enclosureFactor: 0.58,
      effectiveReflectionSpanM: Math.max(14, Math.min(30, Math.min(widthM, lengthM) * 0.55)),
      disableInternalEcho: true,
      atmosphere: { tempCelsius: 20, relativeHumidityPercent: 50 },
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
        wallAlpha: SurfaceImpactResonance.getProfile('concrete').acousticAbsorption + 0.03,
        ceilingAlpha: SurfaceImpactResonance.getProfile('concrete').acousticAbsorption + 0.02,
        enclosureFactor: 0.90,
        effectiveReflectionSpanM: 68,
        disableInternalEcho: true,
        atmosphere: { tempCelsius: 21, relativeHumidityPercent: 40 },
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
        enclosureFactor: 0.53,
        effectiveReflectionSpanM: Math.min(180, Math.max(150, Math.min(lengthM, widthM) * 0.65)),
        disableInternalEcho: true,
        atmosphere: { tempCelsius: 10, relativeHumidityPercent: 38 },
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
        enclosureFactor: isAlley ? 0.65 : 0.52,
        effectiveReflectionSpanM: isAlley ? 28 : Math.max(36, Math.min(48, Math.min(widthM, lengthM) * 2.4)),
        disableInternalEcho: true,
      };
    }

    // Natural outdoor gardens, fields, farms, forest paths, storybook outdoor courses
    return {
      name: `${areaId} Open Natural Field`,
      lengthM,
      widthM,
      heightM: 18,
      floorAlpha: Math.max(floorAlpha, 0.48),
      wallAlpha: 0.58, // foliage / treeline diffuse absorption
      ceilingAlpha: 0.995, // open sky
      enclosureFactor: 0.34,
      effectiveReflectionSpanM: Math.max(46, Math.min(60, Math.sqrt(Math.min(lengthM, 120) * Math.min(widthM, 120)) * 0.65)),
      disableInternalEcho: true,
    };
  }

  // Indoor architectural spaces: derive physical acoustic cavity from structural materials & volume
  const isCaveOrTunnel = key.includes('cave') || key.includes('tunnel') || key.includes('grandgym');
  const isStoneCorridor = key.includes('cellarramp');
  const isStoneVault =
    !isStoneCorridor &&
    (key.includes('cellar') ||
      key.includes('boiler') ||
      key.includes('kitchen') ||
      key.includes('dishwasher') ||
      key.includes('castle') ||
      key.includes('recycling'));
  const isHangerVault =
    key.includes('ballroom') ||
    key.includes('barn') ||
    key.includes('hanger') ||
    key.includes('grandarcade');
  const isFoyerWarmHall =
    (key.includes('foyer') && !key.includes('adventurehousefoyer')) ||
    key.includes('tearoom') ||
    key.includes('tea_room');
  const isGrandVaultedHall =
    !isCaveOrTunnel &&
    !isHangerVault &&
    !isFoyerWarmHall &&
    (key.includes('gym') ||
      key.includes('arcade') ||
      key.includes('playground') ||
      key.includes('ruggedplayfield') ||
      key.includes('dining') ||
      key.includes('adventurehousefoyer') ||
      key.includes('selector') ||
      key.includes('2ndfloor') ||
      key.includes('3rdfloor') ||
      key.includes('mezzanine') ||
      key.includes('simulatedgarden'));
  const isCorridor = key.includes('hallway') || key.includes('ramp') || key.includes('tarsis');

  if (isCaveOrTunnel) {
    return {
      name: `${areaId} Cave Eyring-Norris`,
      lengthM,
      widthM,
      heightM: Math.max(12, (options.ceilingHeightFeet ?? 46) * FEET_TO_METERS),
      floorAlpha: Math.min(floorAlpha, 0.03),
      wallAlpha: SurfaceImpactResonance.getProfile('stone').acousticAbsorption,
      ceilingAlpha: SurfaceImpactResonance.getProfile('stone').acousticAbsorption + 0.005,
      enclosureFactor: 1.0,
      effectiveReflectionSpanM: 86,
      disableInternalEcho: true,
      atmosphere: { tempCelsius: 12, relativeHumidityPercent: 86 },
    };
  }

  if (isHangerVault) {
    return {
      name: `${areaId} Vaulted Hanger Eyring-Norris`,
      lengthM,
      widthM,
      heightM: Math.max(16, (options.ceilingHeightFeet ?? 58) * FEET_TO_METERS),
      floorAlpha: Math.min(floorAlpha, 0.06),
      wallAlpha: 0.075,
      ceilingAlpha: 0.095,
      enclosureFactor: 1.0,
      effectiveReflectionSpanM: 136,
      disableInternalEcho: true,
      atmosphere: { tempCelsius: 19, relativeHumidityPercent: 45 },
    };
  }

  if (isStoneCorridor) {
    return {
      name: `${areaId} Stone Corridor Eyring-Norris`,
      lengthM,
      widthM,
      heightM: Math.max(5.5, (options.ceilingHeightFeet ?? 22) * FEET_TO_METERS),
      floorAlpha: Math.min(floorAlpha, 0.035),
      wallAlpha: SurfaceImpactResonance.getProfile('stone').acousticAbsorption + 0.015,
      ceilingAlpha: SurfaceImpactResonance.getProfile('stone').acousticAbsorption + 0.02,
      enclosureFactor: 1.0,
      effectiveReflectionSpanM: 75,
      disableInternalEcho: true,
      atmosphere: { tempCelsius: 15, relativeHumidityPercent: 68 },
    };
  }

  if (isStoneVault) {
    return {
      name: `${areaId} Stone Chamber Eyring-Norris`,
      lengthM,
      widthM,
      heightM: Math.max(7.5, (options.ceilingHeightFeet ?? 28) * FEET_TO_METERS),
      floorAlpha: Math.min(floorAlpha, 0.045),
      wallAlpha: 0.06,
      ceilingAlpha: 0.06,
      enclosureFactor: 0.96,
      effectiveReflectionSpanM: 62,
      disableInternalEcho: true,
      atmosphere: { tempCelsius: 15, relativeHumidityPercent: 72 },
    };
  }

  if (isFoyerWarmHall) {
    // Foyer / Tea Room: warm furnished architectural entry with grand balustrades, drapes & plaster walls
    return {
      name: `${areaId} Foyer Eyring-Norris`,
      lengthM: Math.min(lengthM, 26),
      widthM: Math.min(widthM, 22),
      heightM: (options.ceilingHeightFeet ?? 22) * FEET_TO_METERS,
      floorAlpha: Math.max(floorAlpha, 0.14),
      wallAlpha: 0.25,
      ceilingAlpha: 0.28,
      enclosureFactor: 0.85,
      effectiveReflectionSpanM: 35,
      disableInternalEcho: true,
      atmosphere: { tempCelsius: 20, relativeHumidityPercent: 52 },
    };
  }

  const ceilingFeet =
    options.ceilingHeightFeet ??
    (isGrandVaultedHall
      ? 45 // Rasta-Manor canonical vaulted ceiling (45 ft)
      : isCorridor
      ? 18
      : 20);

  const heightM = Math.max(3.5, ceilingFeet * FEET_TO_METERS);

  // Wall & ceiling acoustic absorption derived from physical structural material
  const wallAlpha =
    key.includes('wood') || key.includes('livingquarters')
      ? SurfaceImpactResonance.getProfile('wood').acousticAbsorption + 0.07
      : key.includes('library') || key.includes('store') || key.includes('restaurant')
      ? 0.24 // furnishings, books, textiles
      : 0.13; // plastered / stone manor hall walls

  const ceilingAlpha = isGrandVaultedHall ? 0.16 : 0.20;

  return {
    name: `${areaId || 'Indoor'} Eyring-Norris`,
    lengthM: isGrandVaultedHall ? Math.min(lengthM, 52) : lengthM,
    widthM: isGrandVaultedHall ? Math.min(widthM, 28) : widthM,
    heightM,
    floorAlpha: Math.max(floorAlpha, isGrandVaultedHall ? 0.075 : 0.09),
    wallAlpha,
    ceilingAlpha,
    enclosureFactor: isGrandVaultedHall || isCorridor ? 0.95 : 0.88,
    effectiveReflectionSpanM: isGrandVaultedHall || isCorridor ? 52 : undefined,
    disableInternalEcho: true,
    atmosphere: { tempCelsius: 20, relativeHumidityPercent: 50 },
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

  /**
   * Synthetic post-bark echoes are permanently disabled so that scientific environmental
   * reverberation profiles operate cleanly without double-echo artifacts.
   */
  public static resolveEchoState(_areaId: string, _baseDisableInternalEcho: boolean): boolean {
    return true;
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
