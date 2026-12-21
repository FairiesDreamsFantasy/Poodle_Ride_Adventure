/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Accessibility/Arena/Types.ts
 *
 * Canonical typed contracts for modular Arena Accessibility Inspection ('i' / 'q')
 * and Directional Wall Narration across all manors and arenas.
 * Strictly separates architectural/object information from raw coordinate telemetry.
 */

import type { GameState } from '@/src/System/Engine/Core/Types';

export type CardinalWall = 'North' | 'South' | 'East' | 'West';

export interface WallSetDescription {
  North: string;
  South: string;
  East: string;
  West: string;
  /** Optional room-level structural highlights when standing in the open interior. */
  interiorNote?: string;
}

export interface ArenaInspectionResult {
  /** Primary spoken/announced text (zero raw X/Y coordinates or room dimensions). */
  text: string;
  /** Inspection tier that resolved this result. */
  tier: 'interactive_object' | 'room_feature' | 'wall_or_boundary';
}

export type DomainInspector = (state: GameState) => ArenaInspectionResult | null;
export type DomainWallProvider = (
  area: string,
  level: string,
  state?: GameState
) => WallSetDescription | null;

/**
 * Normalizes any 8-way direction (e.g. Northeast) to its primary cardinal axis
 * for wall-facing lookups.
 */
export function normalizeCardinalDirection(direction: string): CardinalWall {
  switch (direction) {
    case 'South':
    case 'Southeast':
    case 'Southwest':
      return 'South';
    case 'East':
      return 'East';
    case 'West':
      return 'West';
    case 'North':
    case 'Northeast':
    case 'Northwest':
    default:
      return 'North';
  }
}

export function getLeftRightWalls(facing: CardinalWall): {
  ahead: CardinalWall;
  left: CardinalWall;
  right: CardinalWall;
} {
  switch (facing) {
    case 'North':
      return { ahead: 'North', left: 'West', right: 'East' };
    case 'South':
      return { ahead: 'South', left: 'East', right: 'West' };
    case 'East':
      return { ahead: 'East', left: 'North', right: 'South' };
    case 'West':
      return { ahead: 'West', left: 'South', right: 'North' };
  }
}
