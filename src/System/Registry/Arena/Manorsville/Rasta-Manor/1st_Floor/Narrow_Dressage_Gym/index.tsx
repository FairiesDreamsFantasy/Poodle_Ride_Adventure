/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Registry/Arena/Manorsville/Rasta-Manor/1st_Floor/Narrow_Dressage_Gym/index.tsx
 * Pure zero-dependency spatial constants for the Narrow Dressage Gym.
 */

export const DRESSAGE_WIDTH = 1000;
export const DRESSAGE_HEIGHT = 2000;

export const TO_GYM_X = 1000;
export const TO_GYM_Y_MIN = 990;
export const TO_GYM_Y_MAX = 1010;

export const TO_WEST_X = 1;
export const TO_WEST_Y_MIN = 990;
export const TO_WEST_Y_MAX = 1010;

export const DRESSAGE_DESCRIPTIONS = {
  START:
    'You are in the Narrow Dressage Gym (1000x2000), a high-ceilinged arena defined by its architectural elegance and scientific precision. The polished hardwood floors, protected by a shatter-resistant glass overlay, reflect the impact-resistant lights above. Long, precise gallop lines are marked on the floor for advanced riding experiments and dressage training.',
  WALLS:
    'The walls are constructed from sturdy brick modules, finished with a smooth, warm glaze that catches the glow of the overhead lighting system. Every detail is designed for impact resistance and safety.',
  WINDOWS:
    'Grand, high-reaching windows dominate the West wall, starting from 10 feet to allow natural light without distracting the rider. To the North, a 10-foot wide window overlooks the West Communal Space, offering a view of the sprawling manor grounds.',
  BARRIER:
    'A 10-foot high climb-resistant barred fence, made of vertical iron and brass elements, separates the main arena floor from the upper spectator level, ensuring the safety of those below.',
  UPPER_LEVEL:
    'At 25 feet high, a 20-foot wide glass-floored perimeter walkway offers a breathtaking perspective for spectators. The seating includes long blue and black ergonomic benches with integrated food tables and rounded safety corners. The walkway stretches 990 feet along the North and South walls, providing ample viewing angles.',
  THEME_ARCH:
    'A magnificent thematic archway stands at the East end, depicting a detailed horseback riding scene with a red barn, ponies, and a traditional farmhouse, serving as the gateway to the Grand Gym.',
  POODLE_BARK:
    "In this gym, the poodle's bark cycle is 3 for the West and 7 for the East, echoing cleanly off the scientific surroundings.",
  SOUND_PROFILE: 'Indoor / Polished Hardwood over Glass',
} as const;
