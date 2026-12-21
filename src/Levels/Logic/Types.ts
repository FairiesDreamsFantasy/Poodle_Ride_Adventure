/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SelectorHouseRouteTarget } from '@/src/World/General';

export type ActiveGameMode = SelectorHouseRouteTarget['gameMode'];

export interface LevelState {
  currentWorld: number;
  currentLevel: number;
  gameMode: ActiveGameMode;
  advanceLevel: () => void;
  setLevel: (level: number) => void;
  setWorldAndLevel: (
    world: number,
    level: number,
    gameMode?: ActiveGameMode
  ) => void;
}
