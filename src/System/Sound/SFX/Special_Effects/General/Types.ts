/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Sound/SFX/Special_Effects/General/Types.ts
 *
 * Scientific Bit-Depth, Surface Acoustic, and Surface-Aware Quadruped Landing Types.
 * Preserves 8-bit, 16-bit, 32-bit, and 64-bit multi-system rendering contracts.
 */

import type { SurfaceAwareLandingPlan } from '@/src/System/AI/In-Game/Category/Sound/Landing';

export type BitDepthMode = 8 | 16 | 32 | 64;

export interface SurfaceAcousticProfile {
  surfaceId: string;
  name: string;
  category: 'garden' | 'street' | 'indoor' | 'special';
  resonance: number;     // 0.0 to 1.0 (Reflectivity)
  damping: number;       // 0.0 to 1.0 (Absorption)
  frictionPitch: number; // Pitch shift factor for footstep/trot
  reverbMix: number;     // Environmental reverb ratio
  thudFrequency: number; // Low-frequency impact
  crunchFrequency: number; // High-frequency texture
}

export interface LayeredSurfaceFXOptions {
  topSurface: string;
  substrateSurface?: string;
  substrateCoupling?: number;
  substrateResonanceFreq?: number;
  time?: number;
  bitDepth?: BitDepthMode;
  fiberTextureGain?: number;
  substrateThudGain?: number;
}

export interface SurfaceAwareLandingFXOptions {
  plan: SurfaceAwareLandingPlan;
  bitDepth?: BitDepthMode;
  time?: number;
  reverbTarget?: AudioNode | null;
}
