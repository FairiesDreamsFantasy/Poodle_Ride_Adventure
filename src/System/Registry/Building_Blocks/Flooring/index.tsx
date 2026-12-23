/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Registry/Building_Blocks/Flooring/index.tsx
 *
 * Scientific Flooring Material Registry uniting Tiles, Carpets, Hardwood,
 * Rugs, Natural Outdoor Substrates, and 64-Bit Acoustic Material Coupling.
 * Derives frictionCoefficient, restitution, and isHardSurface directly from
 * SurfaceImpactResonance constitutive physics (single source of truth).
 */

import { FLOORING_REGISTRY, TILES, CARPETS, HARDWOOD_FLOORS, RUGS } from '@/src/System/Building_Blocks/Flooring';
import { SurfaceImpactResonance, SurfaceAcousticResonanceProfile } from '@/src/System/Engine/Science/Acoustics';

export interface FlooringMaterialSpec {
  id: string;
  label: string;
  category: 'tile' | 'wood' | 'carpet' | 'rug' | 'stone' | 'outdoor' | 'metallic';
  isHardSurface: boolean;
  frictionCoefficient: number;
  restitution: number;
  resonanceProfile: SurfaceAcousticResonanceProfile;
}

interface FlooringMaterialDescriptor {
  label: string;
  category: FlooringMaterialSpec['category'];
}

const MATERIAL_DESCRIPTORS: Readonly<Record<string, FlooringMaterialDescriptor>> = {
  ceramic_tile: { label: 'Polished Ceramic Tile', category: 'tile' },
  ceramic:      { label: 'Glazed Ceramic Flooring', category: 'tile' },
  tile:         { label: 'Architectural Tile', category: 'tile' },
  marble:       { label: 'Polished Manor Marble', category: 'tile' },
  wood:         { label: 'Finished Timber Planks', category: 'wood' },
  deck:         { label: 'Solid Wood Porch Decking', category: 'wood' },
  hardwood:     { label: 'Oak Hardwood Flooring', category: 'wood' },
  carpet:       { label: 'Plush Manor Carpet', category: 'carpet' },
  rug:          { label: 'Woven Area Rug', category: 'rug' },
  cowhide_rug:  { label: 'Feral Cowhide Rug', category: 'rug' },
  tatami:       { label: 'Woven Rush Tatami Mat', category: 'rug' },
  stone:        { label: 'Natural Manor Stone', category: 'stone' },
  slate:        { label: 'Polished Vault Slate', category: 'stone' },
  basalt:       { label: 'Dense Volcanic Basalt', category: 'stone' },
  limestone:    { label: 'Sedimentary Limestone', category: 'stone' },
  granite:      { label: 'Crystalline Granite', category: 'stone' },
  concrete:     { label: 'Reinforced Concrete', category: 'stone' },
  asphalt:      { label: 'Paved Asphalt', category: 'outdoor' },
  brick:        { label: 'Kiln-Fired Manor Brick', category: 'outdoor' },
  cobblestone:  { label: 'Historic Cobblestone', category: 'outdoor' },
  grass:        { label: 'Lush Prairie Grass', category: 'outdoor' },
  soil:         { label: 'Rich Garden Soil', category: 'outdoor' },
  dirt:         { label: 'Compacted Trail Dirt', category: 'outdoor' },
  gravel:       { label: 'Coarse Quartz Gravel', category: 'outdoor' },
  mulch:        { label: 'Aromatic Pine Mulch', category: 'outdoor' },
  moss:         { label: 'Velvet Forest Moss', category: 'outdoor' },
  peat:         { label: 'Compressed Peat Substrate', category: 'outdoor' },
  silt:         { label: 'Fine Riverbed Silt', category: 'outdoor' },
  sand:         { label: 'Granular Coastal Sand', category: 'outdoor' },
  snow:         { label: 'Fresh Powder Snow', category: 'outdoor' },
  ice:          { label: 'Glacial Packed Ice', category: 'outdoor' },
  metal_grate:  { label: 'Steel Walkway Grate', category: 'metallic' },
};

const MATERIAL_SPECS: Record<string, FlooringMaterialSpec> = Object.fromEntries(
  Object.entries(MATERIAL_DESCRIPTORS).map(([id, desc]) => {
    const profile = SurfaceImpactResonance.getProfile(id);
    return [
      id,
      {
        id,
        label: desc.label,
        category: desc.category,
        isHardSurface: profile.isHardSurface,
        frictionCoefficient: profile.kineticFriction,
        restitution: profile.restitution,
        resonanceProfile: profile,
      } satisfies FlooringMaterialSpec,
    ];
  })
);

export function resolveFlooringMaterialSpec(surfaceId: string): FlooringMaterialSpec {
  const key = (surfaceId || 'soil').toLowerCase().replace(/[\s-]+/g, '_');
  if (MATERIAL_SPECS[key]) return MATERIAL_SPECS[key];
  const normalized = SurfaceImpactResonance.normalizeSurfaceId(key);
  if (MATERIAL_SPECS[normalized]) return MATERIAL_SPECS[normalized];
  if (key.includes('oak') || key.includes('parquet')) return MATERIAL_SPECS.hardwood;
  if (key.includes('street')) return MATERIAL_SPECS.asphalt;
  if (key.includes('sidewalk')) return MATERIAL_SPECS.concrete;
  if (key.includes('clover') || key.includes('turf')) return MATERIAL_SPECS.grass;
  if (key.includes('pine')) return MATERIAL_SPECS.mulch;
  return MATERIAL_SPECS.soil;
}

export const FlooringRegistry = {
  id: 'flooring_registry',
  name: 'Flooring Building Block Registry',
  module: 'System/Building_Blocks/Flooring',
  system: FLOORING_REGISTRY,
  tiles: TILES,
  carpets: CARPETS,
  hardwood: HARDWOOD_FLOORS,
  rugs: RUGS,
  materials: MATERIAL_SPECS,
  resolve: resolveFlooringMaterialSpec,
  version: '3.0.0-constitutive-physics',
};
