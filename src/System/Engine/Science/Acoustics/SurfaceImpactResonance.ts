/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * SurfaceImpactResonance — Constitutive Material Physics & Layered Acoustic Impact Solver
 *
 * Derives ALL surface acoustic profiles mathematically from real-world SI material
 * constitutive parameters (bulk density rho, Young's modulus E, viscoelastic loss factor eta,
 * Sabine/Eyring sound absorption alpha_1k, Coulomb kinetic friction mu_k, and micro-grain
 * scale d_grain). Eliminates per-surface magic numbers across all 32 indoor and outdoor
 * surfaces while providing acoustic impedance coupling T = 4*Z1*Z2/(Z1+Z2)^2 and full
 * 2D ballistic kinetic energy + tangential shear physics for surface-aware landings.
 */

import { AcousticStabilizer } from './AcousticStabilizer';

export type SynthSurfaceType = 'hard' | 'soft' | 'carpet';

export type PhysicalMaterialCategory =
  | 'crystalline'
  | 'masonry'
  | 'timber'
  | 'metallic'
  | 'textile'
  | 'granular'
  | 'organic'
  | 'cryogenic';

export interface MaterialConstitutiveData {
  /** Bulk material density rho in kg/m^3 */
  readonly densityKgM3: number;
  /** Effective Young's modulus E in MPa */
  readonly youngsModulusMPa: number;
  /** Viscoelastic internal damping loss factor eta in (0.01, 0.90) */
  readonly lossFactor: number;
  /** Mid-band (1 kHz) Sabine/Eyring sound absorption coefficient alpha in [0.01, 0.92] */
  readonly acousticAbsorption: number;
  /** Kinetic Coulomb friction coefficient mu_k for tangential paw braking */
  readonly kineticFriction: number;
  /** Characteristic surface roughness / particle grain size in mm */
  readonly grainSizeMm: number;
  /** Physical material class for slab radiation & scatter modeling */
  readonly category: PhysicalMaterialCategory;
  /** Whether top layer is a woven/tufted textile that damps high-frequency paw clicks */
  readonly isTextile?: boolean;
}

export interface SurfaceAcousticResonanceProfile {
  surfaceKey: string;
  fundamentalFreqHz: number;
  transientFreqHz: number;
  qFactor: number;
  decayTimeSeconds: number;
  highTransientGain: number;
  restitution: number;
  baseGain: number;
  isHardSurface: boolean;
  isTextile?: boolean;
  // Equation-derived SI physics metadata (zero hardcoded duplication across subsystems)
  acousticAbsorption: number;
  kineticFriction: number;
  grainSizeMm: number;
  lossFactor: number;
  longitudinalWaveSpeedMs: number;
  acousticImpedanceRayls: number;
  materialCategory: PhysicalMaterialCategory;
}

export interface KineticLandingImpactSolution {
  profile: SurfaceAcousticResonanceProfile;
  verticalVelocityMs: number;
  horizontalVelocityMs: number;
  totalSpeedMs: number;
  normalEnergyJoules: number;
  shearEnergyJoules: number;
  totalKineticEnergyJoules: number;
  normalImpulseNs: number;
  impactGain: number;
  shearGain: number;
  skidIntensity: number;
  granularScatterIntensity: number;
  pitchScalar: number;
  transientCutoffHz: number;
  impedanceTransmission: number;
}

/** Standard Earth gravitational acceleration (m/s^2) */
export const STANDARD_GRAVITY_MS2 = 9.80665;
/** Exact international foot-to-meter conversion factor (m/ft) */
export const FEET_TO_METERS = 0.3048;

/**
 * Real-world SI constitutive material table covering ALL 32 indoor & outdoor surfaces.
 * Acoustic frequencies, Q-factors, decay constants, restitution, and gain curves are
 * derived mathematically from these physical quantities rather than hardcoded.
 */
const MATERIAL_CONSTITUTIVE_TABLE: Readonly<Record<string, MaterialConstitutiveData>> = {
  // Crystalline & Glazed Tile / Stone
  ceramic_tile:            { densityKgM3: 2350, youngsModulusMPa: 42000, lossFactor: 0.068, acousticAbsorption: 0.020, kineticFriction: 0.72, grainSizeMm: 0.04, category: 'crystalline' },
  kitchen_ceramic_tile:    { densityKgM3: 2380, youngsModulusMPa: 39500, lossFactor: 0.082, acousticAbsorption: 0.032, kineticFriction: 0.84, grainSizeMm: 0.14, category: 'crystalline' },
  dishwasher_ceramic_tile: { densityKgM3: 2440, youngsModulusMPa: 48500, lossFactor: 0.052, acousticAbsorption: 0.015, kineticFriction: 0.69, grainSizeMm: 0.03, category: 'crystalline' },
  ceramic:                 { densityKgM3: 2350, youngsModulusMPa: 41000, lossFactor: 0.070, acousticAbsorption: 0.020, kineticFriction: 0.72, grainSizeMm: 0.05, category: 'crystalline' },
  tile:         { densityKgM3: 2280, youngsModulusMPa: 38000, lossFactor: 0.074, acousticAbsorption: 0.03, kineticFriction: 0.73, grainSizeMm: 0.06, category: 'crystalline' },
  marble:       { densityKgM3: 2710, youngsModulusMPa: 58000, lossFactor: 0.048, acousticAbsorption: 0.01, kineticFriction: 0.68, grainSizeMm: 0.02, category: 'crystalline' },
  granite:      { densityKgM3: 2750, youngsModulusMPa: 52000, lossFactor: 0.052, acousticAbsorption: 0.015, kineticFriction: 0.79, grainSizeMm: 0.12, category: 'crystalline' },
  stone:        { densityKgM3: 2550, youngsModulusMPa: 44000, lossFactor: 0.056, acousticAbsorption: 0.025, kineticFriction: 0.82, grainSizeMm: 0.35, category: 'masonry' },
  basalt:       { densityKgM3: 2900, youngsModulusMPa: 49000, lossFactor: 0.058, acousticAbsorption: 0.02, kineticFriction: 0.83, grainSizeMm: 0.25, category: 'masonry' },
  slate:        { densityKgM3: 2720, youngsModulusMPa: 43000, lossFactor: 0.062, acousticAbsorption: 0.02, kineticFriction: 0.80, grainSizeMm: 0.14, category: 'masonry' },
  limestone:    { densityKgM3: 2450, youngsModulusMPa: 36000, lossFactor: 0.066, acousticAbsorption: 0.03, kineticFriction: 0.81, grainSizeMm: 0.28, category: 'masonry' },
  brick:        { densityKgM3: 1920, youngsModulusMPa: 24000, lossFactor: 0.078, acousticAbsorption: 0.04, kineticFriction: 0.84, grainSizeMm: 0.45, category: 'masonry' },
  cobblestone:  { densityKgM3: 2300, youngsModulusMPa: 31000, lossFactor: 0.080, acousticAbsorption: 0.05, kineticFriction: 0.83, grainSizeMm: 0.85, category: 'masonry' },
  concrete:     { densityKgM3: 2400, youngsModulusMPa: 30000, lossFactor: 0.085, acousticAbsorption: 0.03, kineticFriction: 0.84, grainSizeMm: 0.30, category: 'masonry' },
  asphalt:      { densityKgM3: 2320, youngsModulusMPa: 14000, lossFactor: 0.118, acousticAbsorption: 0.06, kineticFriction: 0.86, grainSizeMm: 1.40, category: 'masonry' },

  // Structural Timber & Decking
  hardwood:     { densityKgM3: 720,  youngsModulusMPa: 12200, lossFactor: 0.095, acousticAbsorption: 0.08, kineticFriction: 0.78, grainSizeMm: 0.08, category: 'timber' },
  wood:         { densityKgM3: 640,  youngsModulusMPa: 10200, lossFactor: 0.105, acousticAbsorption: 0.10, kineticFriction: 0.77, grainSizeMm: 0.12, category: 'timber' },
  deck:         { densityKgM3: 560,  youngsModulusMPa: 8400,  lossFactor: 0.135, acousticAbsorption: 0.12, kineticFriction: 0.79, grainSizeMm: 0.22, category: 'timber' },

  // Metallic Structures
  metal_grate:  { densityKgM3: 7850, youngsModulusMPa: 82000, lossFactor: 0.054, acousticAbsorption: 0.04, kineticFriction: 0.74, grainSizeMm: 0.18, category: 'metallic' },

  // Textiles & Woven Mats
  carpet:       { densityKgM3: 220,  youngsModulusMPa: 2.2,   lossFactor: 0.520, acousticAbsorption: 0.55, kineticFriction: 0.92, grainSizeMm: 0.60, category: 'textile', isTextile: true },
  rug:          { densityKgM3: 280,  youngsModulusMPa: 3.4,   lossFactor: 0.460, acousticAbsorption: 0.44, kineticFriction: 0.90, grainSizeMm: 0.55, category: 'textile', isTextile: true },
  cowhide_rug:  { densityKgM3: 360,  youngsModulusMPa: 5.8,   lossFactor: 0.400, acousticAbsorption: 0.36, kineticFriction: 0.88, grainSizeMm: 0.40, category: 'textile', isTextile: true },
  tatami:       { densityKgM3: 410,  youngsModulusMPa: 8.5,   lossFactor: 0.370, acousticAbsorption: 0.34, kineticFriction: 0.89, grainSizeMm: 0.75, category: 'textile', isTextile: true },

  // Organic Natural Outdoor Substrates
  grass:        { densityKgM3: 420,  youngsModulusMPa: 9.0,   lossFactor: 0.390, acousticAbsorption: 0.62, kineticFriction: 0.85, grainSizeMm: 1.80, category: 'organic' },
  moss:         { densityKgM3: 290,  youngsModulusMPa: 3.6,   lossFactor: 0.470, acousticAbsorption: 0.70, kineticFriction: 0.91, grainSizeMm: 1.10, category: 'organic' },
  peat:         { densityKgM3: 380,  youngsModulusMPa: 5.2,   lossFactor: 0.430, acousticAbsorption: 0.64, kineticFriction: 0.90, grainSizeMm: 1.50, category: 'organic' },
  mulch:        { densityKgM3: 480,  youngsModulusMPa: 14.0,  lossFactor: 0.350, acousticAbsorption: 0.56, kineticFriction: 0.87, grainSizeMm: 11.0, category: 'organic' },

  // Granular Earth & Mineral Substrates
  silt:         { densityKgM3: 1380, youngsModulusMPa: 18.0,  lossFactor: 0.360, acousticAbsorption: 0.46, kineticFriction: 0.84, grainSizeMm: 0.15, category: 'granular' },
  soil:         { densityKgM3: 1550, youngsModulusMPa: 42.0,  lossFactor: 0.310, acousticAbsorption: 0.42, kineticFriction: 0.88, grainSizeMm: 0.90, category: 'granular' },
  dirt:         { densityKgM3: 1680, youngsModulusMPa: 68.0,  lossFactor: 0.275, acousticAbsorption: 0.38, kineticFriction: 0.86, grainSizeMm: 1.35, category: 'granular' },
  gravel:       { densityKgM3: 1820, youngsModulusMPa: 240.0, lossFactor: 0.175, acousticAbsorption: 0.32, kineticFriction: 0.76, grainSizeMm: 8.50, category: 'granular' },
  sand:         { densityKgM3: 1560, youngsModulusMPa: 28.0,  lossFactor: 0.450, acousticAbsorption: 0.48, kineticFriction: 0.79, grainSizeMm: 0.45, category: 'granular' },

  // Cryogenic Surfaces
  snow:         { densityKgM3: 240,  youngsModulusMPa: 1.6,   lossFactor: 0.580, acousticAbsorption: 0.78, kineticFriction: 0.74, grainSizeMm: 0.65, category: 'cryogenic' },
  ice:          { densityKgM3: 917,  youngsModulusMPa: 9400,  lossFactor: 0.044, acousticAbsorption: 0.02, kineticFriction: 0.18, grainSizeMm: 0.03, category: 'cryogenic' },
};

const DERIVED_PROFILE_CACHE = new Map<string, SurfaceAcousticResonanceProfile>();

/**
 * Pure physics solver deriving all acoustic resonance parameters from SI constitutive data.
 */
function deriveProfileFromConstitutivePhysics(
  surfaceKey: string,
  mat: MaterialConstitutiveData
): SurfaceAcousticResonanceProfile {
  // 1. Longitudinal wave speed c_L = sqrt(E / rho) [m/s] & specific acoustic impedance Z = rho * c_L [Rayls]
  const youngsPa = Math.max(1e5, mat.youngsModulusMPa * 1e6);
  const density = Math.max(50, mat.densityKgM3);
  const cL = Math.sqrt(youngsPa / density);
  const impedanceZ = density * cL;

  // Normalized logarithmic acoustic impedance stiffness S_Z in [0, 1]
  // Spans fresh snow (~1.9e4 Rayls) to dense crystalline/metallic slabs (~2.5e7 Rayls)
  const logZ = Math.log10(Math.max(1e4, impedanceZ));
  const stiffnessNorm = AcousticStabilizer.clampFinite((logZ - 4.25) / 3.15, 0, 1, 0.5);

  // Hard surface physical boundary: Young's modulus > 1 GPa & impedance > 1.2e6 Rayls
  const isHardSurface = mat.youngsModulusMPa >= 1000 && impedanceZ >= 1.2e6 && !mat.isTextile;
  const isTextile = Boolean(mat.isTextile || mat.category === 'textile');

  // 2. Structural modal fundamental frequency f_0 [Hz]
  // Timber panels bend in lower flexural plate modes than monolithic masonry/crystalline slabs.
  const categoryModalFactor =
    mat.category === 'timber'
      ? 0.76
      : mat.category === 'metallic'
      ? 1.06
      : mat.category === 'cryogenic' && isHardSurface
      ? 1.32
      : mat.category === 'crystalline'
      ? 1.04
      : 1.0;

  const rawFundamental =
    (48 + 275 * Math.pow(stiffnessNorm, 1.32) * (1 - 0.30 * mat.lossFactor)) * categoryModalFactor;
  const fundamentalFreqHz = Math.round(AcousticStabilizer.clampFinite(rawFundamental, 46, 360, 120));

  // 3. Structural quality factor Q derived from viscoelastic loss factor eta & stiffness
  const rawQ = (0.44 / Math.max(0.035, mat.lossFactor)) * (0.48 + 0.52 * stiffnessNorm);
  const qFactor = Number(AcousticStabilizer.clampFinite(rawQ, 0.72, 9.4, 2.0).toFixed(2));

  // 4. Viscoelastic coefficient of restitution e = exp(-pi*zeta / sqrt(1 - zeta^2)) * stiffness coupling
  const zeta = AcousticStabilizer.clampFinite(mat.lossFactor * 0.62, 0.02, 0.78, 0.15);
  const elasticRebound = Math.exp((-Math.PI * zeta) / Math.sqrt(Math.max(0.18, 1 - zeta * zeta)));
  const restitution = Number(
    AcousticStabilizer.clampFinite(elasticRebound * (0.26 + 0.62 * stiffnessNorm), 0.10, 0.74, 0.35).toFixed(3)
  );

  // 5. Modal exponential decay time tau_d [s]
  // Hollow/flexural timber decking & metal grates radiate longer low-mid decay tails than solid earth.
  const radiationPersistence =
    mat.category === 'timber'
      ? 3.4
      : mat.category === 'metallic'
      ? 3.1
      : mat.category === 'cryogenic' && !isHardSurface
      ? 5.6
      : mat.category === 'granular' && mat.grainSizeMm > 3
      ? 2.8
      : isHardSurface
      ? 2.2
      : 2.6;
  const rawDecay = (qFactor / (Math.PI * fundamentalFreqHz)) * radiationPersistence;
  const decayTimeSeconds = Number(AcousticStabilizer.clampFinite(rawDecay, 0.024, 0.072, 0.036).toFixed(4));

  // 6. Hertzian contact transient center frequency f_tr [Hz]
  // Scales with inverse Hertzian contact duration tau_c ~ (rho / E)^0.22 plus micro-grain roughness.
  const hertzRatio = Math.pow(youngsPa / (density * 1e6), 0.34);
  const grainBoost =
    mat.category === 'granular' && mat.grainSizeMm >= 4.0
      ? 2.25
      : mat.category === 'timber'
      ? 0.24
      : 1.0;
  let rawTransient = 180 + 420 * hertzRatio * grainBoost * (0.55 + 0.45 * (1 - mat.acousticAbsorption));
  if (isTextile) {
    // Viscoelastic yarn pile strictly attenuates high-frequency paw transients below ~360 Hz
    rawTransient = Math.min(350, 195 + stiffnessNorm * 420);
  }
  const transientFreqHz = Math.round(AcousticStabilizer.clampFinite(rawTransient, 190, 2650, 600));

  // 7. High-frequency transient gain & base acoustic radiation efficiency
  const rawHighTransient = isTextile
    ? 0.12 + stiffnessNorm * 0.45
    : 0.24 + 0.74 * Math.pow(stiffnessNorm, 0.72) * (1 - 0.35 * mat.acousticAbsorption) +
      (mat.category === 'granular' && mat.grainSizeMm >= 4.0 ? 0.28 : 0);
  const highTransientGain = Number(AcousticStabilizer.clampFinite(rawHighTransient, 0.12, 0.98, 0.45).toFixed(3));

  const rawBaseGain = 0.70 + 0.56 * stiffnessNorm + (mat.category === 'cryogenic' && isHardSurface ? 0.12 : 0);
  const baseGain = Number(AcousticStabilizer.clampFinite(rawBaseGain, 0.68, 1.35, 1.0).toFixed(3));

  return {
    surfaceKey,
    fundamentalFreqHz,
    transientFreqHz,
    qFactor,
    decayTimeSeconds,
    highTransientGain,
    restitution,
    baseGain,
    isHardSurface,
    isTextile,
    acousticAbsorption: mat.acousticAbsorption,
    kineticFriction: mat.kineticFriction,
    grainSizeMm: mat.grainSizeMm,
    lossFactor: mat.lossFactor,
    longitudinalWaveSpeedMs: Math.round(cL),
    acousticImpedanceRayls: Math.round(impedanceZ),
    materialCategory: mat.category,
  };
}

export class SurfaceImpactResonance {
  public static getAllSurfaceKeys(): readonly string[] {
    return Object.keys(MATERIAL_CONSTITUTIVE_TABLE);
  }

  public static normalizeSurfaceId(surface: string): string {
    const raw = (surface || 'soil').toLowerCase().trim().replace(/[\s-]+/g, '_');
    if (MATERIAL_CONSTITUTIVE_TABLE[raw]) return raw;
    if (raw === 'ceramictile') return 'ceramic_tile';
    const matchedKey = Object.keys(MATERIAL_CONSTITUTIVE_TABLE).find((k) => raw.includes(k));
    return matchedKey || 'soil';
  }

  public static isTextileSurface(surface: string): boolean {
    const key = this.normalizeSurfaceId(surface);
    const mat = MATERIAL_CONSTITUTIVE_TABLE[key];
    return Boolean(mat?.isTextile || mat?.category === 'textile');
  }

  public static getConstitutiveData(surface: string): MaterialConstitutiveData {
    const key = this.normalizeSurfaceId(surface);
    return MATERIAL_CONSTITUTIVE_TABLE[key] ?? MATERIAL_CONSTITUTIVE_TABLE.soil;
  }

  public static getProfile(surface: string): SurfaceAcousticResonanceProfile {
    const key = this.normalizeSurfaceId(surface);
    const cached = DERIVED_PROFILE_CACHE.get(key);
    if (cached) return cached;
    const mat = MATERIAL_CONSTITUTIVE_TABLE[key] ?? MATERIAL_CONSTITUTIVE_TABLE.soil;
    const derived = deriveProfileFromConstitutivePhysics(key, mat);
    DERIVED_PROFILE_CACHE.set(key, derived);
    return derived;
  }

  /**
   * Computes acoustic impedance transmission coefficient T = 4*Z1*Z2 / (Z1 + Z2)^2
   * between a top surface layer and an underlying substrate.
   */
  public static computeImpedanceTransmission(topSurface: string, substrateSurface?: string): number {
    if (!substrateSurface) return 0;
    const z1 = Math.max(1e3, this.getProfile(topSurface).acousticImpedanceRayls);
    const z2 = Math.max(1e3, this.getProfile(substrateSurface).acousticImpedanceRayls);
    const ratio = (4.0 * z1 * z2) / Math.pow(z1 + z2, 2);
    return AcousticStabilizer.clampFinite(ratio, 0.01, 1.0, 0.25);
  }

  /**
   * Computes layered acoustic physics when a surface sits over a subfloor substrate
   * (e.g., woven rug over ceramic tile, carpet over oak hardwood, grass over soil).
   * Combines geometric compliance coupling with real acoustic impedance transmission T.
   */
  public static getLayeredProfile(
    topSurface: string,
    substrateSurface?: string,
    substrateCoupling: number = 0.25
  ): SurfaceAcousticResonanceProfile {
    const top = this.getProfile(topSurface);
    if (!substrateSurface) return top;
    const sub = this.getProfile(substrateSurface);
    const transmissionT = this.computeImpedanceTransmission(topSurface, substrateSurface);
    const geometricCoupling = AcousticStabilizer.clampFinite(substrateCoupling, 0.05, 0.75, 0.25);
    // Effective mechanical coupling scales with interface transmission while respecting viscoelastic compression
    const c = AcousticStabilizer.clampFinite(
      geometricCoupling * (0.78 + 0.34 * Math.sqrt(transmissionT)),
      0.05,
      0.78,
      geometricCoupling
    );
    const w = 1.0 - c;
    const isTopTextile = Boolean(top.isTextile || this.isTextileSurface(topSurface));

    return {
      surfaceKey: `${top.surfaceKey}_over_${sub.surfaceKey}`,
      fundamentalFreqHz: Math.round(top.fundamentalFreqHz * w + sub.fundamentalFreqHz * c),
      transientFreqHz: Math.round(
        isTopTextile
          ? Math.min(380, top.transientFreqHz * (1 + c * 0.2))
          : top.transientFreqHz * w + sub.transientFreqHz * c
      ),
      qFactor: Number(
        (isTopTextile ? Math.min(1.1, top.qFactor * (1 + c * 0.15)) : top.qFactor * w + sub.qFactor * c).toFixed(2)
      ),
      decayTimeSeconds: Number((top.decayTimeSeconds * w + sub.decayTimeSeconds * c).toFixed(4)),
      highTransientGain: Number(
        (isTopTextile
          ? Math.min(0.28, top.highTransientGain * (1 + c * 0.2))
          : top.highTransientGain * w + sub.highTransientGain * c
        ).toFixed(3)
      ),
      restitution: Number((top.restitution * w + sub.restitution * c).toFixed(3)),
      baseGain: Number((top.baseGain * w + sub.baseGain * c).toFixed(3)),
      isHardSurface: top.isHardSurface,
      isTextile: isTopTextile,
      // Top surface controls airborne absorption & paw friction; substrate gently modulates impedance
      acousticAbsorption: Number(
        AcousticStabilizer.clampFinite(top.acousticAbsorption * 0.85 + sub.acousticAbsorption * 0.15, 0.01, 0.92, top.acousticAbsorption).toFixed(3)
      ),
      kineticFriction: top.kineticFriction,
      grainSizeMm: top.grainSizeMm,
      lossFactor: Number((top.lossFactor * w + sub.lossFactor * c).toFixed(3)),
      longitudinalWaveSpeedMs: Math.round(top.longitudinalWaveSpeedMs * w + sub.longitudinalWaveSpeedMs * c),
      acousticImpedanceRayls: Math.round(top.acousticImpedanceRayls * w + sub.acousticImpedanceRayls * c),
      materialCategory: top.materialCategory,
    };
  }

  public static computeKineticImpactAcoustics(
    surface: string,
    massKg: number,
    impactSpeedMs: number,
    substrateSurface?: string,
    substrateCoupling: number = 0.25
  ): {
    profile: SurfaceAcousticResonanceProfile;
    impactGain: number;
    pitchScalar: number;
    transientCutoffHz: number;
  } {
    const profile = substrateSurface
      ? this.getLayeredProfile(surface, substrateSurface, substrateCoupling)
      : this.getProfile(surface);
    const safeMass = AcousticStabilizer.clampFinite(massKg, 2, 1200, 35);
    const safeSpeed = AcousticStabilizer.clampFinite(Math.abs(impactSpeedMs), 0.2, 40, 4.5);
    const kineticEnergy = 0.5 * safeMass * safeSpeed * safeSpeed;
    const referenceEnergy = 0.5 * 35.0 * 20.25; // Poodle baseline stride kinetic reference
    const energyRatio = Math.sqrt(kineticEnergy / referenceEnergy);
    const impactGain = AcousticStabilizer.applySoftKneeLimiter(
      profile.baseGain * Math.max(0.25, Math.min(1.65, energyRatio))
    );
    const pitchScalar = AcousticStabilizer.clampFinite(Math.pow(35.0 / safeMass, 0.14), 0.68, 1.35, 1.0);
    const transientCutoffHz = AcousticStabilizer.clampNyquistFrequency(profile.transientFreqHz * pitchScalar);
    return {
      profile,
      impactGain,
      pitchScalar,
      transientCutoffHz,
    };
  }

  /**
   * Full 2D ballistic kinetic energy, normal impulse, and Coulomb tangential shear solver
   * for surface-aware landings (Standing Jump, Standard Forward Jump, and Running Jump).
   */
  public static computeLandingImpactPhysics(params: {
    surface: string;
    substrateSurface?: string;
    substrateCoupling?: number;
    massKg: number;
    airtimeSeconds: number;
    forwardDistanceFeet: number;
    elevationDropFeet?: number;
  }): KineticLandingImpactSolution {
    const profile = params.substrateSurface
      ? this.getLayeredProfile(params.surface, params.substrateSurface, params.substrateCoupling ?? 0.24)
      : this.getProfile(params.surface);

    const safeMass = AcousticStabilizer.clampFinite(params.massKg, 8, 250, 48);
    const safeAirSec = AcousticStabilizer.clampFinite(params.airtimeSeconds, 0.22, 1.6, 0.5);
    const safeForwardM = Math.max(0, AcousticStabilizer.sanitizeFinite(params.forwardDistanceFeet, 0)) * FEET_TO_METERS;
    const safeDropM = Math.max(0, AcousticStabilizer.sanitizeFinite(params.elevationDropFeet ?? 0, 0)) * FEET_TO_METERS;

    // Symmetric ballistic apex fall velocity v_y0 = 0.5 * g * t_air, plus extra potential drop 2*g*dh
    const vyApex = 0.5 * STANDARD_GRAVITY_MS2 * safeAirSec;
    const verticalVelocityMs = Math.sqrt(vyApex * vyApex + 2.0 * STANDARD_GRAVITY_MS2 * safeDropM);
    const horizontalVelocityMs = safeForwardM / safeAirSec;
    const totalSpeedMs = Math.sqrt(verticalVelocityMs * verticalVelocityMs + horizontalVelocityMs * horizontalVelocityMs);

    const normalEnergyJoules = 0.5 * safeMass * verticalVelocityMs * verticalVelocityMs;
    const shearEnergyJoules = 0.5 * safeMass * horizontalVelocityMs * horizontalVelocityMs;
    const totalKineticEnergyJoules = normalEnergyJoules + shearEnergyJoules;
    const normalImpulseNs = safeMass * (1.0 + profile.restitution) * verticalVelocityMs;

    // Normalize against a reference standing jump (m = 48 kg, t_air = 0.5 s => v_y = 2.45 m/s)
    const refNormalEnergy = 0.5 * 48.0 * Math.pow(0.5 * STANDARD_GRAVITY_MS2 * 0.5, 2);
    const normalEnergyScale = Math.sqrt(normalEnergyJoules / Math.max(1, refNormalEnergy));
    const totalEnergyScale = Math.pow(totalKineticEnergyJoules / Math.max(1, refNormalEnergy), 0.32);

    const impactGain = AcousticStabilizer.applySoftKneeLimiter(
      profile.baseGain * AcousticStabilizer.clampFinite(0.62 * normalEnergyScale + 0.38 * totalEnergyScale, 0.45, 1.55, 1.0)
    );

    // Tangential Coulomb shear intensity scales with horizontal speed & friction work
    const speedNormX = AcousticStabilizer.clampFinite(horizontalVelocityMs / 13.5, 0, 1.25, 0);
    const shearGain = AcousticStabilizer.clampFinite(
      speedNormX * (0.45 + 0.55 * profile.kineticFriction) * (profile.isTextile ? 0.65 : 1.0),
      0,
      1.0,
      0
    );

    // Slip / micro-skid intensity is inversely proportional to kinetic friction mu_k on hard/smooth surfaces
    const slipTendency = AcousticStabilizer.clampFinite((0.95 - profile.kineticFriction) / 0.77, 0, 1, 0);
    const skidIntensity = profile.isHardSurface
      ? AcousticStabilizer.clampFinite(speedNormX * slipTendency * (0.6 + 0.4 * profile.restitution), 0, 1, 0)
      : 0;

    // Granular scatter burst scales logarithmically with particle grain size d_grain on loose substrates
    const grainLog = profile.grainSizeMm >= 0.35 ? Math.log10(1 + profile.grainSizeMm * 2.5) : 0;
    const granularScatterIntensity =
      !profile.isHardSurface && !profile.isTextile
        ? AcousticStabilizer.clampFinite((0.28 + 0.72 * speedNormX) * grainLog * 0.75, 0, 1, 0)
        : 0;

    const pitchScalar = AcousticStabilizer.clampFinite(Math.pow(48.0 / safeMass, 0.14), 0.75, 1.28, 1.0);
    const transientCutoffHz = AcousticStabilizer.clampNyquistFrequency(
      profile.transientFreqHz * pitchScalar * (1.0 + 0.12 * speedNormX)
    );
    const impedanceTransmission = this.computeImpedanceTransmission(params.surface, params.substrateSurface);

    return {
      profile,
      verticalVelocityMs,
      horizontalVelocityMs,
      totalSpeedMs,
      normalEnergyJoules,
      shearEnergyJoules,
      totalKineticEnergyJoules,
      normalImpulseNs,
      impactGain,
      shearGain,
      skidIntensity,
      granularScatterIntensity,
      pitchScalar,
      transientCutoffHz,
      impedanceTransmission,
    };
  }
}
