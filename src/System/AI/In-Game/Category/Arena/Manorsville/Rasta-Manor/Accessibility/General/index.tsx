/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Accessibility/General/index.tsx
 *
 * Delegates Manorsville / Rasta-Manor Information Input narration to the canonical
 * modular Accessibility Arena engine (`System/AI/In-Game/Category/Accessibility/Narration/Arena/`).
 * Eliminates duplicate/unreachable room checks and raw coordinate dumps.
 */

import type { GameState } from '@/src/System/Engine/Core/Types';
import { getArenaInformationInputText } from '@/src/System/AI/In-Game/Category/Accessibility/Narration/Arena';

export function resolveManorsvilleInputNarration(state: GameState): string {
  return getArenaInformationInputText(state);
}
