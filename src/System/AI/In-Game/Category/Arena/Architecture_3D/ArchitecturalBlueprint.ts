/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalBlueprint.ts
 *
 * Scientific 3-D Architectural Module Factory for all Manors & Warp Houses.
 * Replaces trivial metadata-only 3-D animation stubs with mathematically
 * structured 3-D blueprints containing projection geometry, lighting rigs,
 * surface optics, and live perspective rendering methods.
 */

import {
  Manor3DSpec,
  ManorProjectedPoint2D,
  project3DPoint,
  renderManor3DScene,
} from './PerspectiveEngine';

export interface ScientificManor3DModule {
  readonly name: string;
  readonly spec: Manor3DSpec;
  readonly geometry: {
    readonly ceilingHeightFeet: number;
    readonly defaultFovDegrees: number;
    readonly eyeHeightFeet: number;
    readonly surfaceReflectivity: number;
  };
  projectPoint: (
    camX: number,
    camY: number,
    camZ: number,
    width: number,
    height: number
  ) => ManorProjectedPoint2D;
  render: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: any,
    time: number
  ) => void;
}

function getReflectivityForPattern(pattern: Manor3DSpec['floorPattern']): number {
  switch (pattern) {
    case 'marble_veined':
      return 0.72;
    case 'checkered_pink_white':
    case 'checkered_black_red':
    case 'checkered_white_green':
    case 'ceramic_white':
      return 0.58;
    case 'hardwood_plank':
      return 0.42;
    case 'stone_flagstone':
    case 'brick_running_bond':
      return 0.28;
    case 'carpet_plush':
    case 'grass_meadow':
      return 0.10;
    default:
      return 0.35;
  }
}

export function createScientificManor3DModule(spec: Manor3DSpec): ScientificManor3DModule {
  const defaultFovDegrees = 65;
  const eyeHeightFeet = 10.5;
  return {
    name: spec.name,
    spec,
    geometry: {
      ceilingHeightFeet: spec.ceilingHeightFeet,
      defaultFovDegrees,
      eyeHeightFeet,
      surfaceReflectivity: getReflectivityForPattern(spec.floorPattern),
    },
    projectPoint: (camX, camY, camZ, width, height) =>
      project3DPoint(camX, camY, camZ, width, height, defaultFovDegrees),
    render: (ctx, width, height, state, time) =>
      renderManor3DScene(ctx, width, height, state, time, spec),
  };
}
