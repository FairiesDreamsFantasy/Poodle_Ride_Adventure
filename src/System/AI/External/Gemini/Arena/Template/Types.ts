/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Arena/Template/Types.ts
 *
 * Canonical TypeScript interfaces for Poodle Ride Adventure's bespoke Smart Arena Templates.
 * Supports non-hardcoded dynamic dimensions, 64-bit acoustic profiles, and layered floor substrates.
 */

import { AreaRegistryDefinition } from '@/src/System/Registry/AI/In-Game/Category/Arena';

export type TemplateRenderStyle =
  | 'Pixelated'
  | '2-D'
  | 'Simulated_3-D'
  | '3-D'
  | 'Rainbow'
  | 'Hybrid'
  | 'Sky'
  | 'Flooring';

export type TemplateMovementMode = 'Exploratory' | 'Hybrid' | 'Path';

export interface ArenaDimensionsSpec {
  width: number;
  height: number;
  laneCount?: number;
  laneWidthFeet?: number;
}

export interface ArenaAcousticsSpec {
  reverbDecaySec: number;
  helmholtzHz: number;
  absorptionAlpha: number;
  dopplerFactor: number;
}

export interface SkyTemplateProfile {
  id: string;
  name: string;
  skyColor: string;
  horizonColor: string;
  fogDensity: number;
  ambientLight: number;
  timeOfDayLabel: 'Dawn' | 'Midday' | 'Golden Hour' | 'Dusk' | 'Starlight';
  celestialBodies: string[];
}

export type ArenaConfigurationProfile =
  | 'Path'
  | 'Exploratory'
  | 'Dual-Hybrid'
  | 'Tunnel-Path'
  | 'Bridge-Connector'
  | 'Terraced-Sanctuary';

export interface ArenaTemplateArchetype {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  renderStyle: TemplateRenderStyle;
  movementMode: TemplateMovementMode;
  configurationProfile?: ArenaConfigurationProfile;
  realWorldInspiration?: string;
  gentleGlowColor?: string;
  hasSeriesOfPlants?: boolean;
  hasFlowingRiverBelowPath?: boolean;
  hasLargeFlowers?: boolean;
  hasMeaningfulCarvings?: boolean;
  isTunnelLike?: boolean;
  dimensions: ArenaDimensionsSpec;
  isOutdoor: boolean;
  material: AreaRegistryDefinition['material'];
  primarySurfaceId: string;
  substrateSurfaceId?: string;
  substrateCoupling?: number;
  themePhrase: string;
  surfaceType: string;
  acoustics: ArenaAcousticsSpec;
  visuals: {
    fogDensity: number;
    skyColor: string;
    horizonColor: string;
    scenery: string[];
    ambientLight: number;
  };
  narrativeSeed: string;
}
