/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { WORLD_1_LEVEL_1_ENTRY } from '@/src/World/1/Levels/Level_1';
import { WORLD_1_LEVEL_2_ENTRY } from '@/src/World/1/Levels/Level_2';
import { WORLD_1_LEVEL_3_ENTRY } from '@/src/World/1/Levels/Level_3';
import { WORLD_1_LEVEL_4_ENTRY } from '@/src/World/1/Levels/Level_4';
import { WORLD_1_LEVEL_5_ENTRY } from '@/src/World/1/Levels/Level_5';
import { WORLD_1_LEVEL_6_ENTRY } from '@/src/World/1/Levels/Level_6';
import { WORLD_1_LEVEL_7_ENTRY } from '@/src/World/1/Levels/Level_7';
import { WORLD_1_LEVEL_8_ENTRY } from '@/src/World/1/Levels/Level_8';
import { WORLD_1_LEVEL_9_ENTRY } from '@/src/World/1/Levels/Level_9';
import { WORLD_1_LEVEL_10_ENTRY } from '@/src/World/1/Levels/Level_10';
import { WORLD_1_LEVEL_11_ENTRY } from '@/src/World/1/Levels/Level_11';
import { WORLD_1_LEVEL_12_ENTRY } from '@/src/World/1/Levels/Level_12';
import { WORLD_1_LEVEL_13_ENTRY } from '@/src/World/1/Levels/Level_13';
import { WORLD_1_LEVEL_14_ENTRY } from '@/src/World/1/Levels/Level_14';
import { WORLD_1_LEVEL_15_ENTRY } from '@/src/World/1/Levels/Level_15';
import { WORLD_1_LEVEL_16_ENTRY } from '@/src/World/1/Levels/Level_16';
import { WORLD_1_LEVEL_17_ENTRY } from '@/src/World/1/Levels/Level_17';
import { WORLD_1_LEVEL_18_ENTRY } from '@/src/World/1/Levels/Level_18';
import { WORLD_1_LEVEL_19_ENTRY } from '@/src/World/1/Levels/Level_19';
import { WORLD_1_LEVEL_20_ENTRY } from '@/src/World/1/Levels/Level_20';
import { WorldLevelEntry } from '@/src/World/General';

export * from '@/src/World/1/Levels/Level_1';
export * from '@/src/World/1/Levels/Level_2';
export * from '@/src/World/1/Levels/Level_3';
export * from '@/src/World/1/Levels/Level_4';
export * from '@/src/World/1/Levels/Level_5';
export * from '@/src/World/1/Levels/Level_6';
export * from '@/src/World/1/Levels/Level_7';
export * from '@/src/World/1/Levels/Level_8';
export * from '@/src/World/1/Levels/Level_9';
export * from '@/src/World/1/Levels/Level_10';
export * from '@/src/World/1/Levels/Level_11';
export * from '@/src/World/1/Levels/Level_12';
export * from '@/src/World/1/Levels/Level_13';
export * from '@/src/World/1/Levels/Level_14';
export * from '@/src/World/1/Levels/Level_15';
export * from '@/src/World/1/Levels/Level_16';
export * from '@/src/World/1/Levels/Level_17';
export * from '@/src/World/1/Levels/Level_18';
export * from '@/src/World/1/Levels/Level_19';
export * from '@/src/World/1/Levels/Level_20';

export const WORLD_1_LEVEL_LINEUP: WorldLevelEntry[] = [
  WORLD_1_LEVEL_1_ENTRY,
  WORLD_1_LEVEL_2_ENTRY,
  WORLD_1_LEVEL_3_ENTRY,
  WORLD_1_LEVEL_4_ENTRY,
  WORLD_1_LEVEL_5_ENTRY,
  WORLD_1_LEVEL_6_ENTRY,
  WORLD_1_LEVEL_7_ENTRY,
  WORLD_1_LEVEL_8_ENTRY,
  WORLD_1_LEVEL_9_ENTRY,
  WORLD_1_LEVEL_10_ENTRY,
  WORLD_1_LEVEL_11_ENTRY,
  WORLD_1_LEVEL_12_ENTRY,
  WORLD_1_LEVEL_13_ENTRY,
  WORLD_1_LEVEL_14_ENTRY,
  WORLD_1_LEVEL_15_ENTRY,
  WORLD_1_LEVEL_16_ENTRY,
  WORLD_1_LEVEL_17_ENTRY,
  WORLD_1_LEVEL_18_ENTRY,
  WORLD_1_LEVEL_19_ENTRY,
  WORLD_1_LEVEL_20_ENTRY,
];

export function getWorld1LevelEntry(levelNumber: number): WorldLevelEntry | undefined {
  return WORLD_1_LEVEL_LINEUP.find((entry) => entry.levelNumber === levelNumber);
}
