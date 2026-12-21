/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Accessibility/PorchAndStreetNarration.ts
 *
 * Delegates Front Porch, Back Porch, Sidewalk, and Street narration to the unified
 * modular `System/AI/In-Game/Category/Accessibility/Arena/Manorsville/` module.
 * Strictly zero raw coordinates, zero room dimensions, and accurate ceramic/brick materials.
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import {
  inspectManorsvilleExterior,
  resolveDirectionalWallSummary,
} from '@/src/System/AI/In-Game/Category/Accessibility/Arena';

export function getScientificPorchOrStreetInspection(state: GameState): string | null {
  const { area } = state;
  if (area !== 'FrontPorch' && area !== 'BackPorch' && area !== 'Sidewalk' && area !== 'Street') {
    return null;
  }
  const result = inspectManorsvilleExterior(state);
  return result ? result.text : null;
}

export function getScientificPorchOrStreetWallDescription(
  area: string,
  direction: string,
  x: number,
  y: number
): string | null {
  if (area !== 'FrontPorch' && area !== 'BackPorch' && area !== 'Sidewalk' && area !== 'Street') {
    return null;
  }
  return resolveDirectionalWallSummary(direction, area, x, y, 'Floor');
}
