/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Ramps/index.tsx
 *
 * Finalized, Flattened Canonical Ramps Building Block.
 * Consumes protected Sky Ramp (19.5 ft) & Cellar Ramp (19.5 ft x 50 ft Tarcist)
 * dimensions from the pure acyclic Floor_Foyer Registry (zero circular imports).
 */
import React from 'react';
import {
  SKY_TARCIST_WIDTH,
  FOYER_FLOOR_WARP_Y_MIN,
  FOYER_FLOOR_WARP_Y_MAX,
  FOYER_SKY_WARP_Y_MIN,
  FOYER_SKY_WARP_Y_MAX,
  CELLAR_TARCIST_WIDTH,
  CELLAR_TARCIST_DEPTH,
  CELLAR_FLOOR_WARP_Y_MIN,
  CELLAR_FLOOR_WARP_Y_MAX,
  CELLAR_B1_WARP_Y_MIN,
  CELLAR_B1_WARP_Y_MAX,
  CELLAR_DOOR_Y,
  CELLAR_DOOR_X_MIN,
  CELLAR_DOOR_X_MAX,
  CELLAR_EXTERIOR_MIRROR_X,
  CELLAR_EXTERIOR_MIRROR_Y_MIN,
  CELLAR_EXTERIOR_MIRROR_Y_MAX,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/1st_Floor/Floor_Foyer';

export interface TarcistRampSpec {
  id: 'sky_ramp' | 'cellar_ramp';
  name: string;
  widthFeet: number;
  depthFeet: number;
  xMin: number;
  xMax: number;
  lowerEndYMin: number;
  lowerEndYMax: number;
  upperEndYMin: number;
  upperEndYMax: number;
  doorway?: {
    y: number;
    xMin: number;
    xMax: number;
    exteriorMirror: { x: number; yMin: number; yMax: number; shape: 'Square' };
  };
}

export const SKY_RAMP_SPEC: TarcistRampSpec = {
  id: 'sky_ramp',
  name: 'Rasta-Manor Sky Ramp (19.5ft Protected Width)',
  widthFeet: SKY_TARCIST_WIDTH,
  depthFeet: 60,
  xMin: 20 - SKY_TARCIST_WIDTH,
  xMax: 20,
  lowerEndYMin: FOYER_FLOOR_WARP_Y_MIN,
  lowerEndYMax: FOYER_FLOOR_WARP_Y_MAX,
  upperEndYMin: FOYER_SKY_WARP_Y_MIN,
  upperEndYMax: FOYER_SKY_WARP_Y_MAX,
};

export const CELLAR_RAMP_SPEC: TarcistRampSpec = {
  id: 'cellar_ramp',
  name: 'Rasta-Manor Cellar Ramp (19.5ft x 50ft Deepened Tarcist)',
  widthFeet: CELLAR_TARCIST_WIDTH,
  depthFeet: CELLAR_TARCIST_DEPTH,
  xMin: 20 - CELLAR_TARCIST_WIDTH,
  xMax: 20,
  lowerEndYMin: CELLAR_B1_WARP_Y_MIN,
  lowerEndYMax: CELLAR_B1_WARP_Y_MAX,
  upperEndYMin: CELLAR_FLOOR_WARP_Y_MIN,
  upperEndYMax: CELLAR_FLOOR_WARP_Y_MAX,
  doorway: {
    y: CELLAR_DOOR_Y,
    xMin: CELLAR_DOOR_X_MIN,
    xMax: CELLAR_DOOR_X_MAX,
    exteriorMirror: {
      x: CELLAR_EXTERIOR_MIRROR_X,
      yMin: CELLAR_EXTERIOR_MIRROR_Y_MIN,
      yMax: CELLAR_EXTERIOR_MIRROR_Y_MAX,
      shape: 'Square',
    },
  },
};

export const RASTA_MANOR_RAMPS: Record<'SkyRamp' | 'CellarRamp', TarcistRampSpec> = {
  SkyRamp: SKY_RAMP_SPEC,
  CellarRamp: CELLAR_RAMP_SPEC,
};

export const GeneralRamps: React.FC<any> = (props) => (
  <div id="ramps-general">{props.children}</div>
);

export const Ramps = GeneralRamps;
export default RASTA_MANOR_RAMPS;
