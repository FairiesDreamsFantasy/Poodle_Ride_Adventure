/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * SurfaceImpactResonance — Material Physics & Layered Acoustic Impact Solver
 * Adopted from Opossum Ride Adventure's scientific surface strategy and extended
 * with layered substrate coupling (e.g., rug over ceramic tile, carpet over hardwood)
 * for Poodle Ride Adventure.
 */

import { AcousticStabilizer } from './AcousticStabilizer';

export type SynthSurfaceType = 'hard' | 'soft' | 'carpet';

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
}

const SURFACE_RESONANCE_TABLE: Record<string, SurfaceAcousticResonanceProfile> = {
  ceramic_tile: { surfaceKey: 'ceramic_tile', fundamentalFreqHz: 265, transientFreqHz: 2600, qFactor: 6.4, decayTimeSeconds: 0.036, highTransientGain: 0.94, restitution: 0.62, baseGain: 1.00, isHardSurface: true },
  ceramic:      { surfaceKey: 'ceramic',      fundamentalFreqHz: 265, transientFreqHz: 2450, qFactor: 6.4, decayTimeSeconds: 0.036, highTransientGain: 0.94, restitution: 0.62, baseGain: 1.00, isHardSurface: true },
  tile:         { surfaceKey: 'tile',         fundamentalFreqHz: 255, transientFreqHz: 2400, qFactor: 6.0, decayTimeSeconds: 0.038, highTransientGain: 0.92, restitution: 0.60, baseGain: 1.00, isHardSurface: true },
  deck:         { surfaceKey: 'deck',         fundamentalFreqHz: 150, transientFreqHz: 350,  qFactor: 2.8, decayTimeSeconds: 0.068, highTransientGain: 0.72, restitution: 0.42, baseGain: 1.10, isHardSurface: true },
  wood:         { surfaceKey: 'wood',         fundamentalFreqHz: 160, transientFreqHz: 380,  qFactor: 4.2, decayTimeSeconds: 0.065, highTransientGain: 0.75, restitution: 0.45, baseGain: 1.10, isHardSurface: true },
  hardwood:     { surfaceKey: 'hardwood',     fundamentalFreqHz: 175, transientFreqHz: 420,  qFactor: 4.6, decayTimeSeconds: 0.060, highTransientGain: 0.78, restitution: 0.48, baseGain: 1.15, isHardSurface: true },
  carpet:       { surfaceKey: 'carpet',       fundamentalFreqHz: 54,  transientFreqHz: 210,  qFactor: 0.72, decayTimeSeconds: 0.032, highTransientGain: 0.14, restitution: 0.14, baseGain: 0.78, isHardSurface: false, isTextile: true },
  rug:          { surfaceKey: 'rug',          fundamentalFreqHz: 60,  transientFreqHz: 250,  qFactor: 0.78, decayTimeSeconds: 0.034, highTransientGain: 0.18, restitution: 0.17, baseGain: 0.82, isHardSurface: false, isTextile: true },
  cowhide_rug:  { surfaceKey: 'cowhide_rug',  fundamentalFreqHz: 66,  transientFreqHz: 310,  qFactor: 0.84, decayTimeSeconds: 0.034, highTransientGain: 0.22, restitution: 0.21, baseGain: 0.85, isHardSurface: false, isTextile: true },
  tatami:       { surfaceKey: 'tatami',       fundamentalFreqHz: 72,  transientFreqHz: 340,  qFactor: 0.88, decayTimeSeconds: 0.035, highTransientGain: 0.24, restitution: 0.24, baseGain: 0.84, isHardSurface: false, isTextile: true },
  asphalt:      { surfaceKey: 'asphalt',      fundamentalFreqHz: 210, transientFreqHz: 1100, qFactor: 3.8, decayTimeSeconds: 0.032, highTransientGain: 0.82, restitution: 0.54, baseGain: 1.05, isHardSurface: true },
  concrete:     { surfaceKey: 'concrete',     fundamentalFreqHz: 230, transientFreqHz: 1450, qFactor: 5.2, decayTimeSeconds: 0.034, highTransientGain: 0.88, restitution: 0.58, baseGain: 1.12, isHardSurface: true },
  brick:        { surfaceKey: 'brick',        fundamentalFreqHz: 252, transientFreqHz: 1780, qFactor: 6.1, decayTimeSeconds: 0.033, highTransientGain: 0.91, restitution: 0.61, baseGain: 1.16, isHardSurface: true },
  cobblestone:  { surfaceKey: 'cobblestone',  fundamentalFreqHz: 240, transientFreqHz: 1520, qFactor: 5.8, decayTimeSeconds: 0.035, highTransientGain: 0.89, restitution: 0.59, baseGain: 1.14, isHardSurface: true },
  slate:        { surfaceKey: 'slate',        fundamentalFreqHz: 270, transientFreqHz: 1650, qFactor: 7.4, decayTimeSeconds: 0.036, highTransientGain: 0.91, restitution: 0.64, baseGain: 1.18, isHardSurface: true },
  basalt:       { surfaceKey: 'basalt',       fundamentalFreqHz: 285, transientFreqHz: 1700, qFactor: 7.9, decayTimeSeconds: 0.034, highTransientGain: 0.93, restitution: 0.66, baseGain: 1.22, isHardSurface: true },
  limestone:    { surfaceKey: 'limestone',    fundamentalFreqHz: 260, transientFreqHz: 1640, qFactor: 7.2, decayTimeSeconds: 0.037, highTransientGain: 0.89, restitution: 0.61, baseGain: 1.20, isHardSurface: true },
  stone:        { surfaceKey: 'stone',        fundamentalFreqHz: 280, transientFreqHz: 1600, qFactor: 8.5, decayTimeSeconds: 0.035, highTransientGain: 0.95, restitution: 0.65, baseGain: 1.20, isHardSurface: true },
  granite:      { surfaceKey: 'granite',      fundamentalFreqHz: 295, transientFreqHz: 1750, qFactor: 8.8, decayTimeSeconds: 0.033, highTransientGain: 0.96, restitution: 0.70, baseGain: 1.25, isHardSurface: true },
  marble:       { surfaceKey: 'marble',       fundamentalFreqHz: 310, transientFreqHz: 1900, qFactor: 9.2, decayTimeSeconds: 0.034, highTransientGain: 0.98, restitution: 0.72, baseGain: 1.30, isHardSurface: true },
  metal_grate:  { surfaceKey: 'metal_grate',  fundamentalFreqHz: 340, transientFreqHz: 2500, qFactor: 7.8, decayTimeSeconds: 0.045, highTransientGain: 0.95, restitution: 0.68, baseGain: 1.18, isHardSurface: true },
  moss:         { surfaceKey: 'moss',         fundamentalFreqHz: 72,  transientFreqHz: 320,  qFactor: 1.2, decayTimeSeconds: 0.030, highTransientGain: 0.28, restitution: 0.16, baseGain: 0.78, isHardSurface: false },
  peat:         { surfaceKey: 'peat',         fundamentalFreqHz: 78,  transientFreqHz: 380,  qFactor: 1.3, decayTimeSeconds: 0.032, highTransientGain: 0.31, restitution: 0.18, baseGain: 0.82, isHardSurface: false },
  silt:         { surfaceKey: 'silt',         fundamentalFreqHz: 86,  transientFreqHz: 460,  qFactor: 1.5, decayTimeSeconds: 0.031, highTransientGain: 0.34, restitution: 0.22, baseGain: 0.85, isHardSurface: false },
  soil:         { surfaceKey: 'soil',         fundamentalFreqHz: 95,  transientFreqHz: 1200, qFactor: 1.8, decayTimeSeconds: 0.025, highTransientGain: 0.42, restitution: 0.26, baseGain: 1.00, isHardSurface: false },
  dirt:         { surfaceKey: 'dirt',         fundamentalFreqHz: 105, transientFreqHz: 1150, qFactor: 2.1, decayTimeSeconds: 0.028, highTransientGain: 0.46, restitution: 0.28, baseGain: 1.00, isHardSurface: false },
  grass:        { surfaceKey: 'grass',        fundamentalFreqHz: 82,  transientFreqHz: 400,  qFactor: 1.4, decayTimeSeconds: 0.026, highTransientGain: 0.35, restitution: 0.20, baseGain: 0.85, isHardSurface: false },
  mulch:        { surfaceKey: 'mulch',        fundamentalFreqHz: 88,  transientFreqHz: 450,  qFactor: 1.6, decayTimeSeconds: 0.030, highTransientGain: 0.40, restitution: 0.22, baseGain: 0.90, isHardSurface: false },
  gravel:       { surfaceKey: 'gravel',       fundamentalFreqHz: 130, transientFreqHz: 1800, qFactor: 4.5, decayTimeSeconds: 0.042, highTransientGain: 0.84, restitution: 0.32, baseGain: 1.10, isHardSurface: false },
  sand:         { surfaceKey: 'sand',         fundamentalFreqHz: 76,  transientFreqHz: 500,  qFactor: 1.3, decayTimeSeconds: 0.036, highTransientGain: 0.38, restitution: 0.15, baseGain: 0.80, isHardSurface: false },
  snow:         { surfaceKey: 'snow',         fundamentalFreqHz: 60,  transientFreqHz: 300,  qFactor: 0.9, decayTimeSeconds: 0.044, highTransientGain: 0.30, restitution: 0.10, baseGain: 0.70, isHardSurface: false },
  ice:          { surfaceKey: 'ice',          fundamentalFreqHz: 330, transientFreqHz: 2200, qFactor: 6.8, decayTimeSeconds: 0.039, highTransientGain: 0.94, restitution: 0.68, baseGain: 1.35, isHardSurface: true },
};

export class SurfaceImpactResonance {
  public static isTextileSurface(surface: string): boolean {
    const normalized = (surface || '').toLowerCase().replace(/[\s-]+/g, '_');
    return (
      normalized === 'carpet' ||
      normalized === 'rug' ||
      normalized === 'cowhide_rug' ||
      normalized === 'tatami' ||
      normalized.includes('carpet') ||
      normalized.includes('rug') ||
      normalized.includes('tatami')
    );
  }

  public static getProfile(surface: string): SurfaceAcousticResonanceProfile {
    const normalized = (surface || 'soil').toLowerCase().replace(/[\s-]+/g, '_');
    if (SURFACE_RESONANCE_TABLE[normalized]) {
      return SURFACE_RESONANCE_TABLE[normalized];
    }
    const matchedKey = Object.keys(SURFACE_RESONANCE_TABLE).find((k) => normalized.includes(k));
    return matchedKey ? SURFACE_RESONANCE_TABLE[matchedKey] : SURFACE_RESONANCE_TABLE.soil;
  }

  /**
   * Computes layered acoustic physics when a surface sits over a subfloor substrate
   * (e.g., woven rug over forest ceramic tile in RuggedPlayField, or carpet over oak hardwood).
   * When the top layer is a textile (carpet/rug/tatami), paw contact transients stay damped
   * below ~380 Hz instead of inheriting bright ceramic/hardwood scraping frequencies.
   */
  public static getLayeredProfile(
    topSurface: string,
    substrateSurface?: string,
    substrateCoupling: number = 0.25
  ): SurfaceAcousticResonanceProfile {
    const top = this.getProfile(topSurface);
    if (!substrateSurface) return top;
    const sub = this.getProfile(substrateSurface);
    const c = AcousticStabilizer.clampFinite(substrateCoupling, 0.05, 0.75, 0.25);
    const w = 1.0 - c;
    const isTopTextile = Boolean(top.isTextile || this.isTextileSurface(topSurface));

    return {
      surfaceKey: `${top.surfaceKey}_over_${sub.surfaceKey}`,
      fundamentalFreqHz: top.fundamentalFreqHz * w + sub.fundamentalFreqHz * c,
      transientFreqHz: isTopTextile
        ? Math.min(380, top.transientFreqHz * (1 + c * 0.2))
        : top.transientFreqHz * w + sub.transientFreqHz * c,
      qFactor: isTopTextile ? Math.min(1.0, top.qFactor * (1 + c * 0.15)) : top.qFactor * w + sub.qFactor * c,
      decayTimeSeconds: top.decayTimeSeconds * w + sub.decayTimeSeconds * c,
      highTransientGain: isTopTextile
        ? Math.min(0.28, top.highTransientGain * (1 + c * 0.2))
        : top.highTransientGain * w + sub.highTransientGain * c,
      restitution: top.restitution * w + sub.restitution * c,
      baseGain: top.baseGain * w + sub.baseGain * c,
      isHardSurface: top.isHardSurface,
      isTextile: isTopTextile,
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
}
