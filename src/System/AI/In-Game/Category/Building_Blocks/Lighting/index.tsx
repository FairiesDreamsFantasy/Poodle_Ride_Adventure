/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Building_Blocks/Lighting/index.tsx
 *
 * Scientific In-Game AI Engine for Architectural Lighting.
 * Computes ambient illumination profiles, overhead circular LED fixture placement,
 * wall LED strip perspective projections, and Floor-to-Sky vertical light blending.
 */

import { LightingCondition } from '../Tiles';

export interface ArchitecturalLightProfile {
  readonly id: string;
  readonly ambientGlowColor: string;
  readonly ambientGlowAlpha: number;
  readonly ceilingColor: string;
  readonly ceilingBandSecondary: string;
  readonly lampColor: string;
  readonly lampHaloColor: string;
  readonly wallAlpha: number;
  readonly mezzanineBlendAlpha: number;
}

export interface ProjectedWallLed {
  readonly screenX: number;
  readonly screenY: number;
  readonly coreRadius: number;
  readonly glowRadius: number;
}

export class BuildingBlockLightingAI {
  /**
   * Resolves a room's calibrated lighting profile from lighting mode and ceiling height.
   */
  public static resolveRoomLightProfile(
    lighting: LightingCondition,
    options?: {
      readonly ceilingDay?: string;
      readonly ceilingEvening?: string;
      readonly ceilingNight?: string;
      readonly isElevatedMezzanine?: boolean;
    }
  ): ArchitecturalLightProfile {
    const ceilingDay = options?.ceilingDay ?? '#f8f9fa';
    const ceilingEvening = options?.ceilingEvening ?? '#d8dde6';
    const ceilingNight = options?.ceilingNight ?? '#1c2233';

    if (lighting === 'Night') {
      return {
        id: 'night_calibrated',
        ambientGlowColor: '#ffffcc',
        ambientGlowAlpha: options?.isElevatedMezzanine ? 0.34 : 0.28,
        ceilingColor: ceilingNight,
        ceilingBandSecondary: '#232a3d',
        lampColor: '#fff8d6',
        lampHaloColor: 'rgba(255, 245, 195, 0.38)',
        wallAlpha: 0.32,
        mezzanineBlendAlpha: 0.82,
      };
    }

    if (lighting === 'Evening') {
      return {
        id: 'evening_calibrated',
        ambientGlowColor: '#ffefc2',
        ambientGlowAlpha: 0.18,
        ceilingColor: ceilingEvening,
        ceilingBandSecondary: '#cbd2de',
        lampColor: '#fff5cc',
        lampHaloColor: 'rgba(255, 238, 175, 0.28)',
        wallAlpha: 0.62,
        mezzanineBlendAlpha: 0.78,
      };
    }

    return {
      id: 'day_calibrated',
      ambientGlowColor: '#ffffaa',
      ambientGlowAlpha: 0.12,
      ceilingColor: ceilingDay,
      ceilingBandSecondary: '#eef1f5',
      lampColor: '#ffffff',
      lampHaloColor: 'rgba(255, 255, 230, 0.22)',
      wallAlpha: 0.84,
      mezzanineBlendAlpha: 0.72,
    };
  }

  /**
   * Projects wall-mounted architectural LED strips (such as the Floor Foyer
   * Southwest Rectangle LED strip) into perspective screen coordinates.
   */
  public static projectWallLedStrip(
    width: number,
    horizonY: number,
    areaDepthFeet: number,
    xRatio: number = 0.05,
    startYFeet: number = 0,
    endYFeet: number = 828,
    spacingFeet: number = 30
  ): ProjectedWallLed[] {
    const leds: ProjectedWallLed[] = [];
    const safeDepth = Math.max(100, areaDepthFeet);
    const screenX = width * xRatio;

    for (let y = startYFeet; y <= endYFeet; y += Math.max(10, spacingFeet)) {
      const z = Math.max(0.5, (safeDepth - y) / 40);
      const screenY = horizonY - (1 / z) * 200;
      if (screenY > 4 && screenY < horizonY - 4) {
        leds.push({
          screenX,
          screenY,
          coreRadius: 3,
          glowRadius: 12,
        });
      }
    }
    return leds;
  }

  /**
   * Computes deterministic gentle harmonic lamp pulse (never random jitter).
   */
  public static computeLampPulseFactor(timeSeconds: number, frequencyHz: number = 0.4): number {
    return 0.94 + 0.06 * Math.sin(timeSeconds * Math.PI * 2 * frequencyHz);
  }
}
