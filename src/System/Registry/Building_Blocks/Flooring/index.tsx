/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Registry/Building_Blocks/Flooring/index.tsx
 *
 * Scientific Flooring Material Registry uniting Tiles, Carpets, Hardwood,
 * Rugs, Natural Outdoor Substrates, and 64-Bit Acoustic Material Coupling.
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

const MATERIAL_SPECS: Record<string, FlooringMaterialSpec> = {
  ceramic_tile: {
    id: 'ceramic_tile',
    label: 'Polished Ceramic Tile',
    category: 'tile',
    isHardSurface: true,
    frictionCoefficient: 0.72,
    restitution: 0.62,
    resonanceProfile: SurfaceImpactResonance.getProfile('ceramic_tile'),
  },
  marble: {
    id: 'marble',
    label: 'Polished Manor Marble',
    category: 'tile',
    isHardSurface: true,
    frictionCoefficient: 0.68,
    restitution: 0.72,
    resonanceProfile: SurfaceImpactResonance.getProfile('marble'),
  },
  wood: {
    id: 'wood',
    label: 'Finished Timber Planks',
    category: 'wood',
    isHardSurface: true,
    frictionCoefficient: 0.77,
    restitution: 0.45,
    resonanceProfile: SurfaceImpactResonance.getProfile('wood'),
  },
  deck: {
    id: 'deck',
    label: 'Solid Wood Porch Decking',
    category: 'wood',
    isHardSurface: true,
    frictionCoefficient: 0.79,
    restitution: 0.42,
    resonanceProfile: SurfaceImpactResonance.getProfile('deck'),
  },
  hardwood: {
    id: 'hardwood',
    label: 'Oak Hardwood Flooring',
    category: 'wood',
    isHardSurface: true,
    frictionCoefficient: 0.78,
    restitution: 0.48,
    resonanceProfile: SurfaceImpactResonance.getProfile('hardwood'),
  },
  carpet: {
    id: 'carpet',
    label: 'Plush Manor Carpet',
    category: 'carpet',
    isHardSurface: false,
    frictionCoefficient: 0.92,
    restitution: 0.14,
    resonanceProfile: SurfaceImpactResonance.getProfile('carpet'),
  },
  rug: {
    id: 'rug',
    label: 'Woven Area Rug',
    category: 'rug',
    isHardSurface: false,
    frictionCoefficient: 0.90,
    restitution: 0.17,
    resonanceProfile: SurfaceImpactResonance.getProfile('rug'),
  },
  cowhide_rug: {
    id: 'cowhide_rug',
    label: 'Feral Cowhide Rug',
    category: 'rug',
    isHardSurface: false,
    frictionCoefficient: 0.88,
    restitution: 0.21,
    resonanceProfile: SurfaceImpactResonance.getProfile('cowhide_rug'),
  },
  tatami: {
    id: 'tatami',
    label: 'Woven Rush Tatami Mat',
    category: 'rug',
    isHardSurface: false,
    frictionCoefficient: 0.89,
    restitution: 0.24,
    resonanceProfile: SurfaceImpactResonance.getProfile('tatami'),
  },
  stone: {
    id: 'stone',
    label: 'Natural Manor Stone',
    category: 'stone',
    isHardSurface: true,
    frictionCoefficient: 0.82,
    restitution: 0.65,
    resonanceProfile: SurfaceImpactResonance.getProfile('stone'),
  },
  slate: {
    id: 'slate',
    label: 'Polished Vault Slate',
    category: 'stone',
    isHardSurface: true,
    frictionCoefficient: 0.80,
    restitution: 0.64,
    resonanceProfile: SurfaceImpactResonance.getProfile('slate'),
  },
  basalt: {
    id: 'basalt',
    label: 'Dense Volcanic Basalt',
    category: 'stone',
    isHardSurface: true,
    frictionCoefficient: 0.83,
    restitution: 0.66,
    resonanceProfile: SurfaceImpactResonance.getProfile('basalt'),
  },
  limestone: {
    id: 'limestone',
    label: 'Sedimentary Limestone',
    category: 'stone',
    isHardSurface: true,
    frictionCoefficient: 0.81,
    restitution: 0.61,
    resonanceProfile: SurfaceImpactResonance.getProfile('limestone'),
  },
  granite: {
    id: 'granite',
    label: 'Crystalline Granite',
    category: 'stone',
    isHardSurface: true,
    frictionCoefficient: 0.79,
    restitution: 0.70,
    resonanceProfile: SurfaceImpactResonance.getProfile('granite'),
  },
  concrete: {
    id: 'concrete',
    label: 'Reinforced Concrete',
    category: 'stone',
    isHardSurface: true,
    frictionCoefficient: 0.84,
    restitution: 0.58,
    resonanceProfile: SurfaceImpactResonance.getProfile('concrete'),
  },
  asphalt: {
    id: 'asphalt',
    label: 'Paved Asphalt',
    category: 'outdoor',
    isHardSurface: true,
    frictionCoefficient: 0.86,
    restitution: 0.54,
    resonanceProfile: SurfaceImpactResonance.getProfile('asphalt'),
  },
  brick: {
    id: 'brick',
    label: 'Kiln-Fired Manor Brick',
    category: 'outdoor',
    isHardSurface: true,
    frictionCoefficient: 0.84,
    restitution: 0.61,
    resonanceProfile: SurfaceImpactResonance.getProfile('brick'),
  },
  cobblestone: {
    id: 'cobblestone',
    label: 'Historic Cobblestone',
    category: 'outdoor',
    isHardSurface: true,
    frictionCoefficient: 0.83,
    restitution: 0.59,
    resonanceProfile: SurfaceImpactResonance.getProfile('cobblestone'),
  },
  grass: {
    id: 'grass',
    label: 'Lush Prairie Grass',
    category: 'outdoor',
    isHardSurface: false,
    frictionCoefficient: 0.85,
    restitution: 0.20,
    resonanceProfile: SurfaceImpactResonance.getProfile('grass'),
  },
  soil: {
    id: 'soil',
    label: 'Rich Garden Soil',
    category: 'outdoor',
    isHardSurface: false,
    frictionCoefficient: 0.88,
    restitution: 0.26,
    resonanceProfile: SurfaceImpactResonance.getProfile('soil'),
  },
  dirt: {
    id: 'dirt',
    label: 'Compacted Trail Dirt',
    category: 'outdoor',
    isHardSurface: false,
    frictionCoefficient: 0.86,
    restitution: 0.28,
    resonanceProfile: SurfaceImpactResonance.getProfile('dirt'),
  },
  gravel: {
    id: 'gravel',
    label: 'Coarse Quartz Gravel',
    category: 'outdoor',
    isHardSurface: false,
    frictionCoefficient: 0.76,
    restitution: 0.32,
    resonanceProfile: SurfaceImpactResonance.getProfile('gravel'),
  },
  mulch: {
    id: 'mulch',
    label: 'Aromatic Pine Mulch',
    category: 'outdoor',
    isHardSurface: false,
    frictionCoefficient: 0.87,
    restitution: 0.22,
    resonanceProfile: SurfaceImpactResonance.getProfile('mulch'),
  },
  moss: {
    id: 'moss',
    label: 'Velvet Forest Moss',
    category: 'outdoor',
    isHardSurface: false,
    frictionCoefficient: 0.91,
    restitution: 0.16,
    resonanceProfile: SurfaceImpactResonance.getProfile('moss'),
  },
  peat: {
    id: 'peat',
    label: 'Compressed Peat Substrate',
    category: 'outdoor',
    isHardSurface: false,
    frictionCoefficient: 0.90,
    restitution: 0.18,
    resonanceProfile: SurfaceImpactResonance.getProfile('peat'),
  },
  silt: {
    id: 'silt',
    label: 'Fine Riverbed Silt',
    category: 'outdoor',
    isHardSurface: false,
    frictionCoefficient: 0.84,
    restitution: 0.22,
    resonanceProfile: SurfaceImpactResonance.getProfile('silt'),
  },
  sand: {
    id: 'sand',
    label: 'Granular Coastal Sand',
    category: 'outdoor',
    isHardSurface: false,
    frictionCoefficient: 0.79,
    restitution: 0.15,
    resonanceProfile: SurfaceImpactResonance.getProfile('sand'),
  },
  snow: {
    id: 'snow',
    label: 'Fresh Powder Snow',
    category: 'outdoor',
    isHardSurface: false,
    frictionCoefficient: 0.74,
    restitution: 0.10,
    resonanceProfile: SurfaceImpactResonance.getProfile('snow'),
  },
  ice: {
    id: 'ice',
    label: 'Glacial Packed Ice',
    category: 'outdoor',
    isHardSurface: true,
    frictionCoefficient: 0.18,
    restitution: 0.68,
    resonanceProfile: SurfaceImpactResonance.getProfile('ice'),
  },
  metal_grate: {
    id: 'metal_grate',
    label: 'Steel Walkway Grate',
    category: 'metallic',
    isHardSurface: true,
    frictionCoefficient: 0.74,
    restitution: 0.68,
    resonanceProfile: SurfaceImpactResonance.getProfile('metal_grate'),
  },
};

export function resolveFlooringMaterialSpec(surfaceId: string): FlooringMaterialSpec {
  const key = (surfaceId || 'soil').toLowerCase().replace(/[\s-]+/g, '_');
  if (MATERIAL_SPECS[key]) return MATERIAL_SPECS[key];
  if (key.includes('ceramic') || key.includes('tile')) return MATERIAL_SPECS.ceramic_tile;
  if (key.includes('marble')) return MATERIAL_SPECS.marble;
  if (key.includes('deck')) return MATERIAL_SPECS.deck;
  if (key.includes('hardwood') || key.includes('oak') || key.includes('parquet')) return MATERIAL_SPECS.hardwood;
  if (key.includes('wood')) return MATERIAL_SPECS.wood;
  if (key.includes('cowhide')) return MATERIAL_SPECS.cowhide_rug;
  if (key.includes('rug')) return MATERIAL_SPECS.rug;
  if (key.includes('carpet')) return MATERIAL_SPECS.carpet;
  if (key.includes('tatami')) return MATERIAL_SPECS.tatami;
  if (key.includes('asphalt') || key.includes('street')) return MATERIAL_SPECS.asphalt;
  if (key.includes('concrete') || key.includes('sidewalk')) return MATERIAL_SPECS.concrete;
  if (key.includes('brick')) return MATERIAL_SPECS.brick;
  if (key.includes('cobble')) return MATERIAL_SPECS.cobblestone;
  if (key.includes('slate')) return MATERIAL_SPECS.slate;
  if (key.includes('basalt')) return MATERIAL_SPECS.basalt;
  if (key.includes('limestone')) return MATERIAL_SPECS.limestone;
  if (key.includes('granite')) return MATERIAL_SPECS.granite;
  if (key.includes('stone')) return MATERIAL_SPECS.stone;
  if (key.includes('grass') || key.includes('clover') || key.includes('turf')) return MATERIAL_SPECS.grass;
  if (key.includes('gravel')) return MATERIAL_SPECS.gravel;
  if (key.includes('mulch') || key.includes('pine')) return MATERIAL_SPECS.mulch;
  if (key.includes('moss')) return MATERIAL_SPECS.moss;
  if (key.includes('peat')) return MATERIAL_SPECS.peat;
  if (key.includes('silt')) return MATERIAL_SPECS.silt;
  if (key.includes('sand')) return MATERIAL_SPECS.sand;
  if (key.includes('snow')) return MATERIAL_SPECS.snow;
  if (key.includes('ice')) return MATERIAL_SPECS.ice;
  if (key.includes('dirt')) return MATERIAL_SPECS.dirt;
  if (key.includes('metal') || key.includes('grate')) return MATERIAL_SPECS.metal_grate;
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
  version: '2.0.0-scientific',
};
