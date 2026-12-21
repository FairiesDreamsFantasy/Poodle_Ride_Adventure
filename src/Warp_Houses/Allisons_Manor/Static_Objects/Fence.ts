/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { Obstacle } from '@/src/System/Engine/Obstacles';

export const ALLISONS_FENCE: Obstacle = {
  id: 'allisons_manor_fence',
  area: 'AllisonsPorch' as any,
  xMin: 1,
  xMax: 2000,
  yMin: 1,
  yMax: 1,
  description: "A tall fence built with a brass and steel mix. It is painted red and decorated with yellow flowers, green vines, and brown twigs. The ornate gate is part of this structure.",
  isWall: true
};
