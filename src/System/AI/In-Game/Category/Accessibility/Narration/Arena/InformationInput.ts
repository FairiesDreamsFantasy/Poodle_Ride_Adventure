/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Accessibility/Narration/Arena/InformationInput.ts
 *
 * Canonical Narration Facade for Information Input ('i' / 'q') and Shift+MultiTap
 * directional wall/feature inspection.
 *
 * Strictly delegates to the modular domain architecture in
 * `System/AI/In-Game/Category/Accessibility/Arena/`.
 * - ZERO raw X/Y coordinates
 * - ZERO room dimensions
 * - Prioritizes interactive objects -> architectural features -> wall/boundary descriptions.
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import {
  resolveArenaInformationInput,
  resolveDirectionalWallSummary,
  type ArenaInspectionResult,
} from '../../Arena';

export function inspectArenaForInformationInput(state: GameState): ArenaInspectionResult {
  return resolveArenaInformationInput(state);
}

/**
 * Returns the concise spoken/announced inspection string for Information Input ('i' / 'q').
 */
export function getArenaInformationInputText(state: GameState): string {
  return resolveArenaInformationInput(state).text;
}

/**
 * Resolves Shift+MultiTap directional wall & feature narration without embedding
 * hardcoded room logic inside keyboard controller files and without leaking coordinates.
 */
export function resolveShiftMultiTapNarration(state: GameState): string {
  const inspection = resolveArenaInformationInput(state);
  if (inspection.tier === 'interactive_object' || inspection.tier === 'room_feature') {
    return inspection.text;
  }
  return resolveDirectionalWallSummary(
    state.direction,
    state.area,
    state.gridX,
    state.gridY,
    state.level
  );
}
