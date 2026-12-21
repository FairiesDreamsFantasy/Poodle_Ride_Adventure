/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Registry/AI/Visuals/Canvas/index.tsx
 *
 * Registry definitions for the Play Area Canvas Rendering Pipeline.
 * Mirrors src/System/AI/In-Game/Category/Visuals/Canvas/CanvasRenderer.ts.
 */

import { CanvasRenderParams } from '@/src/System/AI/In-Game/Category/Visuals/Canvas';

export interface CanvasVisualRegistryConfig {
  subsystem: 'AI_Visuals_Canvas';
  baseWidth: number;
  baseHeight: number;
  supportedVisualModes: readonly string[];
  defaultVisualMode: string;
  supportedViewModes: readonly ('Rider' | 'POV')[];
  masterpieceWatermarked: boolean;
}

export const CanvasVisualRegistry: CanvasVisualRegistryConfig = {
  subsystem: 'AI_Visuals_Canvas',
  baseWidth: 800,
  baseHeight: 600,
  supportedVisualModes: ['Auto', '2D', 'Simulated3D', '3D', 'Hybrid', '3DPlus', 'Super3D', 'Active3D'],
  defaultVisualMode: 'Auto',
  supportedViewModes: ['Rider', 'POV'],
  masterpieceWatermarked: true
};

export type { CanvasRenderParams };
export * from '@/src/System/AI/In-Game/Category/Visuals/Canvas';
