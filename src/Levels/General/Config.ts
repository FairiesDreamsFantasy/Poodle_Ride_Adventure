/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { WORLD_0_LINEUP, WORLD_1_LINEUP } from '@/src/World';
import { LevelsConfiguration } from './Types';

export const LEVELS_CONFIG: LevelsConfiguration = {
  totalLevels: WORLD_0_LINEUP.totalLevels + WORLD_1_LINEUP.totalLevels,
  world0Levels: WORLD_0_LINEUP.totalLevels,
  world1Levels: WORLD_1_LINEUP.totalLevels,
};
