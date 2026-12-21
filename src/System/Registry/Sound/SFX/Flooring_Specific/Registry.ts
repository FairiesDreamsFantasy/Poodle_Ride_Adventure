/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Registry/Sound/SFX/Flooring_Specific/Registry.ts
 *
 * Scientific Database & Resolver for Flooring-Specific Acoustic Profiles.
 * Fully expanded across all physical surfaces with zero stubs.
 */

import { SurfaceImpactResonance } from '@/src/System/Engine/Science/Acoustics';
import { FlooringSFXRegistration } from './Types';

export const FLOORING_SFX_REGISTRY: Record<string, FlooringSFXRegistration> = {
  ceramic_tile: {
    surfaceId: 'ceramic_tile',
    baseProfile: SurfaceImpactResonance.getProfile('ceramic_tile'),
    substrateLayeringGain: 0.22,
    maxTextureLayerGain: 0.16,
    transientEmphasis: 1.15,
    supportsSubstrateThud: true,
  },
  ceramic: {
    surfaceId: 'ceramic',
    baseProfile: SurfaceImpactResonance.getProfile('ceramic'),
    substrateLayeringGain: 0.22,
    maxTextureLayerGain: 0.16,
    transientEmphasis: 1.15,
    supportsSubstrateThud: true,
  },
  tile: {
    surfaceId: 'tile',
    baseProfile: SurfaceImpactResonance.getProfile('tile'),
    substrateLayeringGain: 0.22,
    maxTextureLayerGain: 0.16,
    transientEmphasis: 1.15,
    supportsSubstrateThud: true,
  },
  marble: {
    surfaceId: 'marble',
    baseProfile: SurfaceImpactResonance.getProfile('marble'),
    substrateLayeringGain: 0.24,
    maxTextureLayerGain: 0.17,
    transientEmphasis: 1.18,
    supportsSubstrateThud: true,
  },
  hardwood: {
    surfaceId: 'hardwood',
    baseProfile: SurfaceImpactResonance.getProfile('hardwood'),
    substrateLayeringGain: 0.26,
    maxTextureLayerGain: 0.16,
    transientEmphasis: 1.05,
    supportsSubstrateThud: true,
  },
  wood: {
    surfaceId: 'wood',
    baseProfile: SurfaceImpactResonance.getProfile('wood'),
    substrateLayeringGain: 0.25,
    maxTextureLayerGain: 0.16,
    transientEmphasis: 1.04,
    supportsSubstrateThud: true,
  },
  deck: {
    surfaceId: 'deck',
    baseProfile: SurfaceImpactResonance.getProfile('deck'),
    substrateLayeringGain: 0.25,
    maxTextureLayerGain: 0.16,
    transientEmphasis: 1.02,
    supportsSubstrateThud: true,
  },
  carpet: {
    surfaceId: 'carpet',
    baseProfile: SurfaceImpactResonance.getProfile('carpet'),
    substrateLayeringGain: 0.30,
    maxTextureLayerGain: 0.18,
    transientEmphasis: 0.72,
    supportsSubstrateThud: true,
  },
  rug: {
    surfaceId: 'rug',
    baseProfile: SurfaceImpactResonance.getProfile('rug'),
    substrateLayeringGain: 0.34,
    maxTextureLayerGain: 0.20,
    transientEmphasis: 0.78,
    supportsSubstrateThud: true,
  },
  cowhide_rug: {
    surfaceId: 'cowhide_rug',
    baseProfile: SurfaceImpactResonance.getProfile('cowhide_rug'),
    substrateLayeringGain: 0.32,
    maxTextureLayerGain: 0.19,
    transientEmphasis: 0.84,
    supportsSubstrateThud: true,
  },
  tatami: {
    surfaceId: 'tatami',
    baseProfile: SurfaceImpactResonance.getProfile('tatami'),
    substrateLayeringGain: 0.28,
    maxTextureLayerGain: 0.17,
    transientEmphasis: 0.86,
    supportsSubstrateThud: true,
  },
  stone: {
    surfaceId: 'stone',
    baseProfile: SurfaceImpactResonance.getProfile('stone'),
    substrateLayeringGain: 0.24,
    maxTextureLayerGain: 0.16,
    transientEmphasis: 1.12,
    supportsSubstrateThud: true,
  },
  slate: {
    surfaceId: 'slate',
    baseProfile: SurfaceImpactResonance.getProfile('slate'),
    substrateLayeringGain: 0.24,
    maxTextureLayerGain: 0.16,
    transientEmphasis: 1.14,
    supportsSubstrateThud: true,
  },
  basalt: {
    surfaceId: 'basalt',
    baseProfile: SurfaceImpactResonance.getProfile('basalt'),
    substrateLayeringGain: 0.23,
    maxTextureLayerGain: 0.16,
    transientEmphasis: 1.16,
    supportsSubstrateThud: true,
  },
  limestone: {
    surfaceId: 'limestone',
    baseProfile: SurfaceImpactResonance.getProfile('limestone'),
    substrateLayeringGain: 0.24,
    maxTextureLayerGain: 0.16,
    transientEmphasis: 1.12,
    supportsSubstrateThud: true,
  },
  granite: {
    surfaceId: 'granite',
    baseProfile: SurfaceImpactResonance.getProfile('granite'),
    substrateLayeringGain: 0.24,
    maxTextureLayerGain: 0.16,
    transientEmphasis: 1.18,
    supportsSubstrateThud: true,
  },
  concrete: {
    surfaceId: 'concrete',
    baseProfile: SurfaceImpactResonance.getProfile('concrete'),
    substrateLayeringGain: 0.22,
    maxTextureLayerGain: 0.15,
    transientEmphasis: 1.10,
    supportsSubstrateThud: true,
  },
  asphalt: {
    surfaceId: 'asphalt',
    baseProfile: SurfaceImpactResonance.getProfile('asphalt'),
    substrateLayeringGain: 0.20,
    maxTextureLayerGain: 0.15,
    transientEmphasis: 1.08,
    supportsSubstrateThud: true,
  },
  brick: {
    surfaceId: 'brick',
    baseProfile: SurfaceImpactResonance.getProfile('brick'),
    substrateLayeringGain: 0.23,
    maxTextureLayerGain: 0.17,
    transientEmphasis: 1.15,
    supportsSubstrateThud: true,
  },
  cobblestone: {
    surfaceId: 'cobblestone',
    baseProfile: SurfaceImpactResonance.getProfile('cobblestone'),
    substrateLayeringGain: 0.24,
    maxTextureLayerGain: 0.16,
    transientEmphasis: 1.12,
    supportsSubstrateThud: true,
  },
  metal_grate: {
    surfaceId: 'metal_grate',
    baseProfile: SurfaceImpactResonance.getProfile('metal_grate'),
    substrateLayeringGain: 0.28,
    maxTextureLayerGain: 0.22,
    transientEmphasis: 1.25,
    supportsSubstrateThud: true,
  },
  grass: {
    surfaceId: 'grass',
    baseProfile: SurfaceImpactResonance.getProfile('grass'),
    substrateLayeringGain: 0.24,
    maxTextureLayerGain: 0.18,
    transientEmphasis: 0.76,
    supportsSubstrateThud: true,
  },
  soil: {
    surfaceId: 'soil',
    baseProfile: SurfaceImpactResonance.getProfile('soil'),
    substrateLayeringGain: 0.25,
    maxTextureLayerGain: 0.18,
    transientEmphasis: 0.82,
    supportsSubstrateThud: true,
  },
  dirt: {
    surfaceId: 'dirt',
    baseProfile: SurfaceImpactResonance.getProfile('dirt'),
    substrateLayeringGain: 0.25,
    maxTextureLayerGain: 0.18,
    transientEmphasis: 0.85,
    supportsSubstrateThud: true,
  },
  gravel: {
    surfaceId: 'gravel',
    baseProfile: SurfaceImpactResonance.getProfile('gravel'),
    substrateLayeringGain: 0.28,
    maxTextureLayerGain: 0.22,
    transientEmphasis: 1.14,
    supportsSubstrateThud: true,
  },
  mulch: {
    surfaceId: 'mulch',
    baseProfile: SurfaceImpactResonance.getProfile('mulch'),
    substrateLayeringGain: 0.26,
    maxTextureLayerGain: 0.19,
    transientEmphasis: 0.80,
    supportsSubstrateThud: true,
  },
  moss: {
    surfaceId: 'moss',
    baseProfile: SurfaceImpactResonance.getProfile('moss'),
    substrateLayeringGain: 0.28,
    maxTextureLayerGain: 0.18,
    transientEmphasis: 0.72,
    supportsSubstrateThud: true,
  },
  peat: {
    surfaceId: 'peat',
    baseProfile: SurfaceImpactResonance.getProfile('peat'),
    substrateLayeringGain: 0.28,
    maxTextureLayerGain: 0.18,
    transientEmphasis: 0.74,
    supportsSubstrateThud: true,
  },
  silt: {
    surfaceId: 'silt',
    baseProfile: SurfaceImpactResonance.getProfile('silt'),
    substrateLayeringGain: 0.26,
    maxTextureLayerGain: 0.18,
    transientEmphasis: 0.76,
    supportsSubstrateThud: true,
  },
  sand: {
    surfaceId: 'sand',
    baseProfile: SurfaceImpactResonance.getProfile('sand'),
    substrateLayeringGain: 0.28,
    maxTextureLayerGain: 0.20,
    transientEmphasis: 0.78,
    supportsSubstrateThud: true,
  },
  snow: {
    surfaceId: 'snow',
    baseProfile: SurfaceImpactResonance.getProfile('snow'),
    substrateLayeringGain: 0.32,
    maxTextureLayerGain: 0.18,
    transientEmphasis: 0.68,
    supportsSubstrateThud: true,
  },
  ice: {
    surfaceId: 'ice',
    baseProfile: SurfaceImpactResonance.getProfile('ice'),
    substrateLayeringGain: 0.20,
    maxTextureLayerGain: 0.15,
    transientEmphasis: 1.28,
    supportsSubstrateThud: true,
  },
};

export function resolveFlooringSFXRegistration(surfaceId: string): FlooringSFXRegistration {
  const normalized = (surfaceId || 'soil').toLowerCase().replace(/[\s-]+/g, '_');
  if (FLOORING_SFX_REGISTRY[normalized]) {
    return FLOORING_SFX_REGISTRY[normalized];
  }
  const profile = SurfaceImpactResonance.getProfile(normalized);
  return {
    surfaceId: profile.surfaceKey,
    baseProfile: profile,
    substrateLayeringGain: 0.25,
    maxTextureLayerGain: 0.18,
    transientEmphasis: profile.isHardSurface ? 1.05 : 0.82,
    supportsSubstrateThud: true,
  };
}
