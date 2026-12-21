/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Registry/Sound/SFX/Flooring_Specific/Types.ts
 *
 * Scientific Types for Flooring-Specific Acoustic & Bit-Depth Profiles.
 */

import { SurfaceAcousticResonanceProfile } from '@/src/System/Engine/Science/Acoustics';

export type AcousticBitMode = 8 | 16 | 32 | 64;

export interface FlooringSFXRegistration {
  surfaceId: string;
  baseProfile: SurfaceAcousticResonanceProfile;
  substrateLayeringGain: number;
  maxTextureLayerGain: number;
  transientEmphasis: number;
  supportsSubstrateThud: boolean;
}
