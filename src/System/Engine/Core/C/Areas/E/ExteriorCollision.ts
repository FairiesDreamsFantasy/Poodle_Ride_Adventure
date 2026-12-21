/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Engine/Core/C/Areas/E/ExteriorCollision.ts
 *
 * Delegates FrontPorch, BackPorch, Sidewalk, and Street boundary validation to
 * the portal-graph-synchronized Arena AI Collision Engine, eliminating legacy
 * inverted FrontPorch checks and unguarded out-of-bounds drift.
 */

import {
  handleScientificPorchCollision,
  handleScientificStreetAndSidewalkCollision,
} from '@/src/System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Collision/PorchAndStreetCollision';

export const handleExteriorCollision = (
  area: string,
  nextX: number,
  nextY: number,
  dims: { width: number; height: number },
  _doorMin?: number,
  _doorMax?: number
) => {
  if (area === 'FrontPorch' || area === 'BackPorch') {
    return handleScientificPorchCollision(area, nextX, nextY, dims);
  }

  if (area === 'Sidewalk' || area === 'Street') {
    return handleScientificStreetAndSidewalkCollision(area, nextX, nextY, dims);
  }

  let isBlocked = false;
  let wallDesc = '';
  if (nextX < 0 || nextX > dims.width || nextY < 0 || nextY > dims.height) {
    isBlocked = true;
    if (nextY >= dims.height) wallDesc = `You have reached the North boundary of ${area}.`;
    else if (nextY <= 0) wallDesc = `You have reached the South boundary of ${area}.`;
    else if (nextX >= dims.width) wallDesc = `You have reached the East boundary of ${area}.`;
    else if (nextX <= 0) wallDesc = `You have reached the West boundary of ${area}.`;
  }

  return { isBlocked, wallDesc };
};
