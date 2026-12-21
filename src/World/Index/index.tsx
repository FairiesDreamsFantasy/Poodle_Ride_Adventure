/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { WorldLineupMetadata, SELECTOR_HOUSE_ROUTES } from '@/src/World/General';
import { WORLD_0_LINEUP } from '@/src/World/0';
import { WORLD_1_LINEUP } from '@/src/World/1';
import { WORLD_N_CONFIG } from '@/src/World/N';
import { AI_GENERATED_WORLD_CONFIG } from '@/src/World/AI-Generated';

export const WORLD_LINEUPS: WorldLineupMetadata[] = [
  WORLD_0_LINEUP,
  WORLD_1_LINEUP,
  WORLD_N_CONFIG,
  AI_GENERATED_WORLD_CONFIG,
];

export function getWorldLineupSummary() {
  return {
    totalWorlds: WORLD_LINEUPS.length,
    world0Levels: WORLD_0_LINEUP.totalLevels,
    world1Levels: WORLD_1_LINEUP.totalLevels,
    aiGeneratedLevels: AI_GENERATED_WORLD_CONFIG.totalLevels,
    selectorHouseRoutes: SELECTOR_HOUSE_ROUTES,
  };
}
