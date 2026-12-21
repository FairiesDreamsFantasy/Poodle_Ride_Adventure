/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { create } from 'zustand';
import { LevelState } from './Types';

export const useLevelLogic = create<LevelState>((set) => ({
  currentWorld: 0,
  currentLevel: 0,
  gameMode: 'official-start',
  advanceLevel: () => set((state) => ({ currentLevel: state.currentLevel + 1 })),
  setLevel: (level) => set({ currentLevel: level }),
  setWorldAndLevel: (world, level, gameMode = 'arena-based') =>
    set({ currentWorld: world, currentLevel: level, gameMode }),
}));
