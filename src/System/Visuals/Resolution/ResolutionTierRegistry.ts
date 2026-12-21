/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * ResolutionTierRegistry.ts
 * Canonical scientific specification and lookup catalog for all 23 resolution modules
 * in System/Visuals/Resolution, binding physical pixel geometries, scanline timings,
 * pixel clocks, and tile partition counts across SD through 8192K spatial tiers.
 */

import {
  RESOLUTION_MATRIX,
  type ResolutionProfile,
} from '@/src/System/AI/In-Game/Category/Visuals/Resolution';

export type ResolutionTierId =
  | 'Very_Low'
  | 'Ultra-Low'
  | 'Low'
  | 'SD'
  | 'Medium-Low'
  | 'Medium'
  | 'Medium-High'
  | 'HD'
  | 'High'
  | '2K'
  | 'Very_High'
  | 'Ultra-High'
  | '4K'
  | '8K'
  | '16K'
  | '32K'
  | '64K'
  | '128K'
  | '256K'
  | '512K'
  | '1024K'
  | '2048K'
  | '4096K'
  | '8192K';

export interface ResolutionScientificSpec {
  id: ResolutionTierId;
  profile: ResolutionProfile;
  totalPixels: number;
  nyquistCyclesPerHeight: number;
  pixelClock60HzMHz: number;
  pixelClock120HzMHz: number;
  horizontalTileCount256: number;
  verticalTileCount256: number;
  totalTiles256: number;
  isSpatialVirtualTier: boolean;
}

export const ORDERED_RESOLUTION_TIERS: readonly ResolutionTierId[] = [
  'Very_Low',
  'Ultra-Low',
  'Low',
  'SD',
  'Medium-Low',
  'Medium',
  'Medium-High',
  'HD',
  'High',
  '2K',
  'Very_High',
  'Ultra-High',
  '4K',
  '8K',
  '16K',
  '32K',
  '64K',
  '128K',
  '256K',
  '512K',
  '1024K',
  '2048K',
  '4096K',
  '8192K',
] as const;

const BLANKING_OVERHEAD_FACTOR = 1.12;
const STANDARD_TILE_EDGE_PX = 256;

export function buildResolutionScientificSpec(tierId: ResolutionTierId): ResolutionScientificSpec {
  const profile = RESOLUTION_MATRIX[tierId] ?? RESOLUTION_MATRIX['HD'];
  const totalPixels = profile.width * profile.height;
  const pixelClock60HzMHz = Number(
    ((totalPixels * 60 * BLANKING_OVERHEAD_FACTOR) / 1_000_000).toFixed(4)
  );
  const pixelClock120HzMHz = Number(
    ((totalPixels * 120 * BLANKING_OVERHEAD_FACTOR) / 1_000_000).toFixed(4)
  );
  const horizontalTileCount256 = Math.ceil(profile.width / STANDARD_TILE_EDGE_PX);
  const verticalTileCount256 = Math.ceil(profile.height / STANDARD_TILE_EDGE_PX);

  return {
    id: tierId,
    profile,
    totalPixels,
    nyquistCyclesPerHeight: Number((profile.height * 0.5).toFixed(2)),
    pixelClock60HzMHz,
    pixelClock120HzMHz,
    horizontalTileCount256,
    verticalTileCount256,
    totalTiles256: horizontalTileCount256 * verticalTileCount256,
    isSpatialVirtualTier: profile.width >= 15360,
  };
}

export const RESOLUTION_SCIENTIFIC_CATALOG: Record<ResolutionTierId, ResolutionScientificSpec> =
  ORDERED_RESOLUTION_TIERS.reduce(
    (acc, tierId) => {
      acc[tierId] = buildResolutionScientificSpec(tierId);
      return acc;
    },
    {} as Record<ResolutionTierId, ResolutionScientificSpec>
  );

export function getResolutionScientificSpec(tierId: ResolutionTierId): ResolutionScientificSpec {
  return RESOLUTION_SCIENTIFIC_CATALOG[tierId];
}

export function getAdjacentResolutionTier(
  currentTier: ResolutionTierId,
  direction: -1 | 1
): ResolutionTierId {
  const idx = ORDERED_RESOLUTION_TIERS.indexOf(currentTier);
  if (idx === -1) return 'HD';
  const nextIdx = Math.min(ORDERED_RESOLUTION_TIERS.length - 1, Math.max(0, idx + direction));
  return ORDERED_RESOLUTION_TIERS[nextIdx];
}
