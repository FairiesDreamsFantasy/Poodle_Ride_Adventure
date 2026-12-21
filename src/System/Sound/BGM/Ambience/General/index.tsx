/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Sound/BGM/Ambience/General/index.tsx
 *
 * Calibrated Ambient Acoustic Profile Resolver for Manor & Outdoor Spaces.
 */

export interface AmbienceAreaProfile {
  channel: 'Streets' | 'Garden' | 'Farm' | 'WindChimes' | 'QuietInterior';
  baseVolume: number;
  lowpassHz: number;
  nightBoostMultiplier: number;
}

export const AMBIENCE_AREA_PROFILES: Record<string, AmbienceAreaProfile> = {
  Street: { channel: 'Streets', baseVolume: 0.055, lowpassHz: 400, nightBoostMultiplier: 1.05 },
  Sidewalk: { channel: 'Streets', baseVolume: 0.055, lowpassHz: 420, nightBoostMultiplier: 1.05 },
  FrontPorch: { channel: 'Streets', baseVolume: 0.055, lowpassHz: 380, nightBoostMultiplier: 1.0 },
  Garden: { channel: 'Garden', baseVolume: 0.045, lowpassHz: 1200, nightBoostMultiplier: 1.15 },
  SimulatedGardenArea: { channel: 'WindChimes', baseVolume: 0.038, lowpassHz: 2400, nightBoostMultiplier: 1.1 },
  PablotsFarm: { channel: 'Farm', baseVolume: 0.05, lowpassHz: 950, nightBoostMultiplier: 1.1 },
  Foyer: { channel: 'QuietInterior', baseVolume: 0.015, lowpassHz: 300, nightBoostMultiplier: 1.0 },
  Cellar: { channel: 'QuietInterior', baseVolume: 0.012, lowpassHz: 220, nightBoostMultiplier: 1.0 }
};

export function getAmbienceProfileForArea(area: string): AmbienceAreaProfile {
  return (
    AMBIENCE_AREA_PROFILES[area] || {
      channel: 'QuietInterior',
      baseVolume: 0.012,
      lowpassHz: 300,
      nightBoostMultiplier: 1.0
    }
  );
}

export function computeNightAmbienceVolume(profile: AmbienceAreaProfile, cstHour: number): number {
  const isNightWindow = cstHour >= 16 || cstHour < 3;
  return isNightWindow ? profile.baseVolume * profile.nightBoostMultiplier : profile.baseVolume;
}
