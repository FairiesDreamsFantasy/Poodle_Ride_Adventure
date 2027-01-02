/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Registry/Arena/Manorsville/Rasta-Manor/1st_Floor/The_Grand_Gym/index.tsx
 * Pure zero-dependency spatial constants for The Grand Gym.
 */

export const GYM_WIDTH = 2000;
export const GYM_HEIGHT = 2000;

export const TO_ARCADE_X_MIN = 1980;
export const TO_ARCADE_X_MAX = 2000;
export const TO_ARCADE_Y = 2000;

export const TO_DRESSAGE_X = 1;
export const TO_DRESSAGE_Y_MIN = 990;
export const TO_DRESSAGE_Y_MAX = 1010;

export const GYM_DESCRIPTIONS = {
  START:
    'You are in The Grand Gym, a massive 2000x2000 foot arena designed for play, practice, and high jumps. The flooring is a white ceramic grid with vibrant orange borders.',
  WALLS:
    'The walls are white, decorated with scattered shiny, colorful circles that catch the impact-protected lights above.',
  SOUTH_BENCHES: 'A long row of benches stretches 2000 feet along the South wall of the gym.',
  SOUTH_WINDOWS: "Windows along the South wall provide a view into the Meditation Hall's Library below.",
  ARCADE_ARCH:
    'A pixelated archway depicting outer space with planets and a rocket ship against an ultra-black background leads North to the West Grand Arcade.',
} as const;
