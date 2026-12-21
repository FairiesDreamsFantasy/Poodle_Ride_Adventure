/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Engine/Core/Utils/Descriptions/General/index.tsx
 *
 * Delegates directional wall narration cleanly to the modular domain architecture in
 * `System/AI/In-Game/Category/Accessibility/Arena/`.
 * Eliminates the legacy 485-line hardcoded if/else monolith.
 */

import { resolveDirectionalWallSummary } from '@/src/System/AI/In-Game/Category/Accessibility/Arena';

export const getWallDescription = (
  direction: string,
  area: string,
  x: number,
  y: number,
  level: string = 'Floor'
): string => {
  return resolveDirectionalWallSummary(direction, area, x, y, level);
};
