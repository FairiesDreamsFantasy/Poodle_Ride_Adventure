/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  SKY_RAMP_SPEC,
  CELLAR_RAMP_SPEC,
  TarcistRampSpec,
} from '@/src/System/Building_Blocks/Ramps/General';

export interface TarcistRampAIStatus {
  area: string;
  level: 'Floor' | 'Sky' | 'Cellar';
  activeRamp: 'SkyRamp' | 'CellarRamp' | 'None';
  spec: TarcistRampSpec | null;
  inTarcistWarpZone: boolean;
  inApproachLanding: boolean;
  isDoorwayAligned: boolean;
  warpWidthFeet: number;
  warpDepthFeet: number;
  guidanceCue: string;
}

export const evaluateTarcistRampAI = (state: GameState): TarcistRampAIStatus => {
  const level = (state.level || 'Floor') as 'Floor' | 'Sky' | 'Cellar';
  const x = state.gridX;
  const y = state.gridY;

  if (state.area === 'Foyer' || state.area === 'CellarRamp' || state.area === 'Cellar') {
    // 1. Protected Sky Ramp Zone (Floor <-> Sky)
    const onSkyFloorWarp =
      state.area === 'Foyer' &&
      level === 'Floor' &&
      x >= SKY_RAMP_SPEC.xMin &&
      x <= SKY_RAMP_SPEC.xMax &&
      y >= SKY_RAMP_SPEC.lowerEndYMin &&
      y <= SKY_RAMP_SPEC.lowerEndYMax;

    const onSkyUpperWarp =
      state.area === 'Foyer' &&
      level === 'Sky' &&
      x >= SKY_RAMP_SPEC.xMin &&
      x <= SKY_RAMP_SPEC.xMax &&
      y >= SKY_RAMP_SPEC.upperEndYMin &&
      y <= SKY_RAMP_SPEC.upperEndYMax;

    if (onSkyFloorWarp || onSkyUpperWarp) {
      return {
        area: state.area,
        level,
        activeRamp: 'SkyRamp',
        spec: SKY_RAMP_SPEC,
        inTarcistWarpZone: true,
        inApproachLanding: false,
        isDoorwayAligned: true,
        warpWidthFeet: SKY_RAMP_SPEC.widthFeet,
        warpDepthFeet: SKY_RAMP_SPEC.depthFeet,
        guidanceCue: onSkyFloorWarp
          ? 'Inside Sky Ramp 19.5ft Tarcist ascent zone at Northwest Floor Foyer (Y1920-1980).'
          : 'Inside Sky Ramp 19.5ft Tarcist descent zone on Sky Foyer mezzanine (Y1340-1400).',
      };
    }

    // 2. Deepened 50-ft Cellar Ramp Tarcist Zone (Floor Foyer <-> Cellar B1)
    const inCellarCorridorX = x >= CELLAR_RAMP_SPEC.xMin && x <= CELLAR_RAMP_SPEC.xMax;
    const onCellarFloorWarp =
      state.area === 'Foyer' &&
      level === 'Floor' &&
      inCellarCorridorX &&
      y >= CELLAR_RAMP_SPEC.upperEndYMin &&
      y <= CELLAR_RAMP_SPEC.upperEndYMax;

    const onCellarB1Warp =
      state.area === 'Foyer' &&
      level === 'Cellar' &&
      inCellarCorridorX &&
      y >= CELLAR_RAMP_SPEC.lowerEndYMin &&
      y <= CELLAR_RAMP_SPEC.lowerEndYMax;

    const onCellarFloorLanding =
      state.area === 'Foyer' &&
      level === 'Floor' &&
      x >= 0 &&
      x <= 25 &&
      y >= 1300 &&
      y < CELLAR_RAMP_SPEC.upperEndYMin;

    const onCellarB1Landing =
      state.area === 'Cellar' &&
      x >= 0 &&
      x <= 25 &&
      y >= 1960 &&
      y <= 2000;

    const doorSpec = CELLAR_RAMP_SPEC.doorway!;
    const isDoorwayAligned = x >= doorSpec.xMin && x <= doorSpec.xMax;

    if (onCellarFloorWarp || onCellarB1Warp || state.area === 'CellarRamp') {
      return {
        area: state.area,
        level,
        activeRamp: 'CellarRamp',
        spec: CELLAR_RAMP_SPEC,
        inTarcistWarpZone: onCellarFloorWarp || onCellarB1Warp,
        inApproachLanding: false,
        isDoorwayAligned,
        warpWidthFeet: CELLAR_RAMP_SPEC.widthFeet,
        warpDepthFeet: CELLAR_RAMP_SPEC.depthFeet,
        guidanceCue: onCellarFloorWarp
          ? 'Inside deepened 50-foot Cellar Ramp Tarcist descent zone (Y1340-1390).'
          : onCellarB1Warp
          ? 'Inside deepened 50-foot Cellar Ramp Tarcist ascent zone (Y1930-1980).'
          : 'Traversing Cellar Ramp structure between Floor Foyer and Cellar B1.',
      };
    }

    if (onCellarFloorLanding || onCellarB1Landing) {
      return {
        area: state.area,
        level,
        activeRamp: 'CellarRamp',
        spec: CELLAR_RAMP_SPEC,
        inTarcistWarpZone: false,
        inApproachLanding: true,
        isDoorwayAligned,
        warpWidthFeet: CELLAR_RAMP_SPEC.widthFeet,
        warpDepthFeet: CELLAR_RAMP_SPEC.depthFeet,
        guidanceCue: onCellarFloorLanding
          ? 'On the Floor Foyer Cellar Ramp landing (Y1300-1340). The 16ft Cellar Door is ahead at X2-18 Y1320, with the 20x20 square mirror on the exterior blue and black triangular wall at X20 (Y1340-1360).'
          : 'On the Northwest indigo Cellar B1 landing (Y1960-2000). Move South into the 50ft Cellar Ramp ascent zone (Y1930-1980) to return to the Floor Foyer.',
      };
    }
  }

  return {
    area: state.area,
    level,
    activeRamp: 'None',
    spec: null,
    inTarcistWarpZone: false,
    inApproachLanding: false,
    isDoorwayAligned: false,
    warpWidthFeet: 0,
    warpDepthFeet: 0,
    guidanceCue: 'No active Tarcist ramp zone at current position.',
  };
};
