/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Sound/SFX/Special_Effects/General/index.tsx
 *
 * Flat modular re-export barrel for Special Effects & Physical Surface Profiles.
 * Decomposes monolithic acoustic logic into flat files:
 *  - Types.ts: BitDepthMode, SurfaceAcousticProfile, LayeredSurfaceFXOptions
 *  - SurfaceProfiles.ts: PHYSICAL_SURFACE_PROFILES database
 *  - SpecialEffectsEngine.ts: SpecialEffectsEngine class & specialEffectsEngine instance
 */

export * from './Types';
export * from './SurfaceProfiles';
export * from './SpecialEffectsEngine';
