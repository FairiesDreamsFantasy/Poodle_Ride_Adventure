/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/1st_Floor/Back_Porch/index.tsx
 *
 * Finalized, Flattened 1st-Floor Back Porch Wall Specification Module.
 * Consolidates North, South, East, and West wall registries from `Wall/` into
 * a single canonical module backed by `Back_Porch` and `System/Registry/`.
 */

export const BackPorchWallRegistry = {
  id: 'Back_Porch_Wall_Registry',
  walls: {
    North: {
      id: 'Back_Porch_North_Wall',
      name: 'North Wall',
      description: 'Kitchen connecting door and serving cutout window overlooking the Back Porch.',
    },
    South: {
      id: 'Back_Porch_South_Wall',
      name: 'South Wall',
      description: '200 white overhang columns with 4-ft brass railings and a 20-ft opening toward the Garden.',
    },
    East: {
      id: 'Back_Porch_East_Wall',
      name: 'East Wall',
      description: 'East porch perimeter fence and picnic area.',
    },
    West: {
      id: 'Back_Porch_West_Wall',
      name: 'West Wall',
      description: 'West porch perimeter fence with three outdoor vending machines.',
    },
  },
} as const;

export const BACK_PORCH_CONFIG = {
  name: 'Back Porch',
  description: 'The scenic outdoor relaxation area.',
} as const;

export const BackPorch = {
  ...BACK_PORCH_CONFIG,
  walls: BackPorchWallRegistry,
} as const;
