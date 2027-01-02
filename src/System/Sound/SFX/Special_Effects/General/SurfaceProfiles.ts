/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Sound/SFX/Special_Effects/General/SurfaceProfiles.ts
 *
 * Equation-Driven Physical Surface Acoustic Profiles Database.
 * Dynamically derives ALL 32 indoor, street, garden, and special surface profiles
 * from SurfaceImpactResonance SI constitutive physics (zero hardcoded magic tables).
 */

import {
  AcousticStabilizer,
  SurfaceImpactResonance,
  SurfaceAcousticResonanceProfile,
} from '@/src/System/Engine/Science/Acoustics';
import { SurfaceAcousticProfile } from './Types';

interface SurfaceLabelMeta {
  name: string;
  category: SurfaceAcousticProfile['category'];
}

const SURFACE_LABEL_MAP: Readonly<Record<string, SurfaceLabelMeta>> = {
  soil:         { name: 'Rich Organic Soil', category: 'garden' },
  dirt:         { name: 'Packed Trail Dirt', category: 'garden' },
  gravel:       { name: 'Coarse Quartz Gravel', category: 'garden' },
  grass:        { name: 'Lush Prairie Switchgrass', category: 'garden' },
  mulch:        { name: 'Dewy Pine Mulch', category: 'garden' },
  moss:         { name: 'Velvet Forest Moss', category: 'garden' },
  peat:         { name: 'Compressed Peat Substrate', category: 'garden' },
  silt:         { name: 'Fine Riverbed Silt', category: 'garden' },
  sand:         { name: 'Granular Coastal Sand', category: 'garden' },
  asphalt:      { name: 'Metropolitan Cracked Asphalt', category: 'street' },
  concrete:     { name: 'Reinforced Concrete Slab', category: 'street' },
  brick:        { name: 'Kiln-Fired Manor Brick Path', category: 'street' },
  cobblestone:  { name: 'Historic Cobblestone Path', category: 'street' },
  ceramic_tile:            { name: 'Polished Ceramic Tile', category: 'indoor' },
  kitchen_ceramic_tile:    { name: 'Non-Slip Commercial Kitchen Ceramic Tile', category: 'indoor' },
  dishwasher_ceramic_tile: { name: 'Vitrified Utility Dishwasher Ceramic Tile', category: 'indoor' },
  ceramic:                 { name: 'Glazed Manor Ceramic', category: 'indoor' },
  tile:         { name: 'Vitrified Floor Tile', category: 'indoor' },
  marble:       { name: 'Polished Manor Marble', category: 'indoor' },
  hardwood:     { name: 'Oak Hardwood Panel', category: 'indoor' },
  wood:         { name: 'Finished Timber Planks', category: 'indoor' },
  deck:         { name: 'Solid Wood Porch Decking', category: 'indoor' },
  stone:        { name: 'Carved Manor Masonry Stone', category: 'indoor' },
  slate:        { name: 'Polished Vault Slate', category: 'indoor' },
  basalt:       { name: 'Dense Volcanic Basalt', category: 'indoor' },
  limestone:    { name: 'Sedimentary Manor Limestone', category: 'indoor' },
  granite:      { name: 'Crystalline Granite Floor', category: 'indoor' },
  carpet:       { name: 'Plush Manor Carpet', category: 'indoor' },
  rug:          { name: 'Woven Area Rug', category: 'indoor' },
  cowhide_rug:  { name: 'Feral Cowhide Rug', category: 'special' },
  tatami:       { name: 'Woven Rush Tatami Mat', category: 'indoor' },
  metal_grate:  { name: 'Industrial Steel Grate', category: 'special' },
  ice:          { name: 'Glacial Packed Ice', category: 'special' },
  snow:         { name: 'Fresh Powder Snow', category: 'special' },
};

function deriveSurfaceAcousticProfile(surfaceId: string, meta: SurfaceLabelMeta): SurfaceAcousticProfile {
  const phys: SurfaceAcousticResonanceProfile = SurfaceImpactResonance.getProfile(surfaceId);

  // Reflectivity / acoustic resonance derived directly from (1 - absorption) and restitution
  const resonance = Number(
    AcousticStabilizer.clampFinite(
      (1.0 - phys.acousticAbsorption) * (0.28 + 0.95 * phys.restitution),
      0.05,
      0.96,
      0.35
    ).toFixed(3)
  );
  const damping = Number(AcousticStabilizer.clampFinite(1.0 - resonance, 0.04, 0.95, 0.5).toFixed(3));
  const frictionPitch = Number(
    AcousticStabilizer.clampFinite(0.82 + phys.restitution * 0.78 + (1.0 - phys.kineticFriction) * 0.14, 0.82, 1.45, 1.0).toFixed(3)
  );
  const reverbMix = Number(
    AcousticStabilizer.clampFinite((1.0 - phys.acousticAbsorption) * resonance * 0.62, 0.02, 0.60, 0.15).toFixed(3)
  );
  const thudFrequency = Math.round(
    AcousticStabilizer.clampFinite(phys.fundamentalFreqHz * 0.48, 44, 150, 85)
  );
  const crunchFrequency = Math.round(
    AcousticStabilizer.clampFinite(
      phys.isTextile ? Math.min(380, phys.transientFreqHz * 1.1) : phys.transientFreqHz * 1.18,
      220,
      3200,
      1200
    )
  );

  return {
    surfaceId,
    name: meta.name,
    category: meta.category,
    resonance,
    damping,
    frictionPitch,
    reverbMix,
    thudFrequency,
    crunchFrequency,
  };
}

export const PHYSICAL_SURFACE_PROFILES: Record<string, SurfaceAcousticProfile> = Object.fromEntries(
  Object.entries(SURFACE_LABEL_MAP).map(([id, meta]) => [id, deriveSurfaceAcousticProfile(id, meta)])
);
