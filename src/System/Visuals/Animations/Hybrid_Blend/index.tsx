/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Hybrid Blend System
 * Scientific multi-system visual compositor combining 3-D perspective scenes
 * with 2-D orthographic architectural blueprints, polygon edge shading, and
 * calibrated retro scanline optical clarity across the entire game.
 */

import {
  resolveVisualPipelineConfig,
  applyVisualModePostPass,
} from '@/src/System/AI/In-Game/Category/Visuals/Hybrid/index.tsx';
import type { GameState } from '@/src/System/Engine/Core/Types/GameState';

export const HybridBlend = {
  name: 'Hybrid Blend',
  description: 'Multi-system scientific compositor blending 3-D perspective, architectural polygons, pixel-grid clarity, and live 2-D floorplan overlays.',
  resolveHybridProfile: (isLegacyHardware: boolean = false) =>
    resolveVisualPipelineConfig('Hybrid', 1, { isLegacy: isLegacyHardware, maxDPR: 2 }),
  composeHybridFrame: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: GameState,
    nowSeconds: number,
    isNight: boolean,
    isLegacyHardware: boolean = false
  ) => {
    const profile = resolveVisualPipelineConfig('Hybrid', state.pixelRatio || 1, {
      isLegacy: isLegacyHardware,
      maxDPR: 2,
    });
    applyVisualModePostPass(ctx, width, height, state, profile, nowSeconds, isNight);
  },
};
