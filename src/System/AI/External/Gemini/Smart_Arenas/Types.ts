/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Smart_Arenas/Types.ts
 *
 * Canonical data structures for Poodle Ride Adventure's Smart Arena engine.
 */

import { AreaRegistryDefinition } from '@/src/System/Registry/AI/In-Game/Category/Arena';
import {
  ArenaConfigurationProfile,
  TemplateMovementMode,
  TemplateRenderStyle,
} from '../Arena/Template/Types';

export type ArenaStorageSource = 'ram_disk' | 'local_storage';

export interface ArenaGenerationMeta {
  phase:
    | 'connecting'
    | 'waiting'
    | 'streaming'
    | 'retrying'
    | 'parsing'
    | 'complete'
    | 'error';
  elapsedMs: number;
  charsReceived: number;
  activeModel: string;
  attempt: number;
  maxAttempts: number;
  detail?: string;
}

export type SectorPortalDirection = 'North' | 'South' | 'East' | 'West';

export interface SectorGridPosition {
  col: number;
  row: number;
}

export interface SectorPortalLinks {
  North?: string;
  South?: string;
  East?: string;
  West?: string;
}

export interface SmartArenaSector {
  id: number;
  name: string;
  placeId: string;
  templateId: string;
  category: string;
  movementMode: TemplateMovementMode;
  configurationProfile?: ArenaConfigurationProfile;
  realWorldInspiration?: string;
  gentleGlowColor?: string;
  hasSeriesOfPlants?: boolean;
  hasFlowingRiverBelowPath?: boolean;
  hasLargeFlowers?: boolean;
  hasMeaningfulCarvings?: boolean;
  isTunnelLike?: boolean;
  renderStyle: TemplateRenderStyle;
  widthFeet: number;
  lengthFeet: number;
  laneCount?: number;
  laneWidthFeet?: number;
  isOutdoor: boolean;
  material: AreaRegistryDefinition['material'];
  primarySurfaceId: string;
  substrateSurfaceId?: string;
  substrateCoupling?: number;
  theme: string;
  gravity: number;
  windSpeed: number;
  surfaceType: string;
  longDescription: string;
  gridPosition?: SectorGridPosition;
  portals?: SectorPortalLinks;
  acoustics: {
    reverbDecaySec: number;
    helmholtzHz: number;
    absorptionAlpha: number;
    dopplerFactor: number;
  };
  visuals: {
    fogDensity: number;
    skyColor: string;
    horizonColor: string;
    scenery: string[];
    ambientLight: number;
    isGeminiSky?: boolean;
    gentleGlowColor?: string;
  };
}

export interface SmartArenaConfig {
  id: number;
  name: string;
  predictableName?: string;
  theme: string;
  templateId: string;
  category: string;
  configurationProfile?: ArenaConfigurationProfile;
  realWorldInspiration?: string;
  gentleGlowColor?: string;
  isAIGenerated?: boolean;
  generatedAt?: string;
  storageSource?: ArenaStorageSource;
  sectors: SmartArenaSector[];
  hotspots: { x: number; y: number; type: string }[];
}

export interface StoredArenaSummary {
  arenaId: number;
  predictableName: string;
  name: string;
  theme: string;
  sectorCount: number;
  createdAt: string;
  source: ArenaStorageSource;
  bytes: number;
  isAIGenerated: boolean;
}
