/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { WORLD_0_LINEUP, WORLD_1_LINEUP, WORLD_N_CONFIG, AI_GENERATED_WORLD_CONFIG } from '@/src/World';

export const LevelsIndex = {
  id: 'levels_index',
  name: 'Levels Root Index',
  description: 'Aggregates levels from all sub-worlds (World 0, World 1 [20 levels], World N, and AI-Generated sanctuaries).',
  standard: '20,000%_ULTRA_BROAD',
  totalRegisteredWorlds: 4,
  world0Levels: WORLD_0_LINEUP.totalLevels,
  world1Levels: WORLD_1_LINEUP.totalLevels,
  aiGeneratedLevels: AI_GENERATED_WORLD_CONFIG.totalLevels,
};

export function getLevelsIndexSummary() {
  return {
    index: LevelsIndex,
    lineups: [WORLD_0_LINEUP, WORLD_1_LINEUP, WORLD_N_CONFIG, AI_GENERATED_WORLD_CONFIG],
  };
}
