/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { create } from 'zustand';
import { LevelState } from './Types';

export const useLevelLogic = create<LevelState>((set, get) => ({
  currentWorld: 0,
  currentLevel: 0,
  gameMode: 'official-start',
  aiGeneratedArenaNumber: 1,
  aiGeneratedCompletedLevels: 0,
  advanceLevel: () => set((state) => ({ currentLevel: state.currentLevel + 1 })),
  advanceAIGeneratedLevel: () => {
    const prev = get();
    const completedLevels = prev.aiGeneratedCompletedLevels + 1;
    const nextArenaNumber = prev.aiGeneratedArenaNumber + 1;
    set({
      currentWorld: 1,
      currentLevel: nextArenaNumber,
      gameMode: 'ai-generated',
      aiGeneratedArenaNumber: nextArenaNumber,
      aiGeneratedCompletedLevels: completedLevels,
    });
    return { nextArenaNumber, completedLevels };
  },
  resetAIGeneratedProgress: () =>
    set({
      aiGeneratedArenaNumber: 1,
      aiGeneratedCompletedLevels: 0,
    }),
  setLevel: (level) => set({ currentLevel: level }),
  setWorldAndLevel: (world, level, gameMode = 'arena-based') =>
    set({ currentWorld: world, currentLevel: level, gameMode }),
}));
