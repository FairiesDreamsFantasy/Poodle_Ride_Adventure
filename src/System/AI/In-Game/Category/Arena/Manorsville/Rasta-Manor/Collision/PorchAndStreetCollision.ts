/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Collision/PorchAndStreetCollision.ts
 *
 * Scientific, Portal-Graph-Synchronized Collision Engine for:
 * - FrontPorch (8000 x 250 ft)
 * - BackPorch (8000 x 250 ft)
 * - Sidewalk (8000 x 40 ft)
 * - Street (8000 x 60 ft)
 *
 * Eliminates legacy inverted FrontPorch collision checks, unblocked BackPorch
 * North wall clipping, and hardcoded 990..1010 doorway constants.
 */

import { formulateAreaMetrics } from '@/src/System/AI/In-Game/Category/Arena';
import { evaluatePortalGraphCollision } from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/SpatialPortalGraph';

export interface ExteriorCollisionOutcome {
  isBlocked: boolean;
  wallDesc: string;
}

/**
 * Evaluates boundary collisions for FrontPorch and BackPorch strictly through
 * the Spatial Portal Graph, ensuring open doorways and manor path exits never
 * conflict with solid facade walls or brass railings.
 */
export function handleScientificPorchCollision(
  area: 'FrontPorch' | 'BackPorch' | string,
  nextX: number,
  nextY: number,
  currentDims?: { width: number; height: number }
): ExteriorCollisionOutcome {
  const metrics = currentDims || formulateAreaMetrics(area);
  const graphOutcome = evaluatePortalGraphCollision(area, nextX, nextY, metrics);
  if (graphOutcome) {
    return graphOutcome;
  }
  return { isBlocked: false, wallDesc: '' };
}

/**
 * Evaluates boundary collisions for Manorsville Sidewalk and Street through
 * the Spatial Portal Graph (replacing hardcoded 990..1010 and open OOB drift).
 */
export function handleScientificStreetAndSidewalkCollision(
  area: 'Sidewalk' | 'Street' | string,
  nextX: number,
  nextY: number,
  currentDims?: { width: number; height: number }
): ExteriorCollisionOutcome {
  const metrics = currentDims || formulateAreaMetrics(area);
  const graphOutcome = evaluatePortalGraphCollision(area, nextX, nextY, metrics);
  if (graphOutcome) {
    return graphOutcome;
  }
  return { isBlocked: false, wallDesc: '' };
}
