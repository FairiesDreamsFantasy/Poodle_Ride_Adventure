/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Registry/AI/Visuals/Resolution/index.tsx
 *
 * Registry bridge for the Scientific Resolution & Viewport Matrix Pipeline.
 * Mirrors src/System/AI/In-Game/Category/Visuals/Resolution/ResolutionEngine.ts.
 */

export {
  RESOLUTION_MATRIX,
  calculateBackingStoreDimensions,
  calculateVRAMEstimateMB,
  calculateAspectCorrectionMatrix,
  solveSubPixelDownsamplingFactor,
  classifyViewportResolution,
  type ResolutionProfile
} from '@/src/System/AI/In-Game/Category/Visuals/Resolution';

export const ResolutionVisualRegistry = {
  subsystem: 'AI_Visuals_Resolution',
  defaultTier: 'HD',
  supportedAspectRatios: ['4:3', '3:2', '16:9', '21:9', '17:9']
} as const;
