/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Building_Blocks/Types.ts
 *
 * Data structures for Gemini AI Building Blocks (Exploratory, Path-Based, and Hybrid arenas).
 */

import { AreaRegistryDefinition } from '@/src/System/Registry/AI/In-Game/Category/Arena';

export type BuildingBlockCategory = 'Exploratory' | 'PathBased' | 'Hybrid';

export interface BuildingBlockDefinition {
  id: string;
  name: string;
  category: BuildingBlockCategory;
  widthFeet: number;
  lengthFeet: number;
  material: AreaRegistryDefinition['material'];
  isOutdoor: boolean;
  surfaceType: string;
  primarySurfaceId: string;
  substrateSurfaceId?: string;
  substrateCoupling?: number;
  theme: string;
  reverbDecaySec: number;
  helmholtzHz: number;
  scenery: string[];
  hotspots: { x: number; y: number; type: string }[];
  longDescription: string;
}

export interface PreGeneratedWorldManifest {
  worldNumber: number;
  worldName: string;
  blocks: BuildingBlockDefinition[];
  totalFootprintWidth: number;
  totalFootprintLength: number;
  generatedAt: string;
}
