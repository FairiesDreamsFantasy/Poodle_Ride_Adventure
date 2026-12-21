/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
// Crafted Obstacles Building Block
export interface CraftedObstacleItem {
  id: string;
  name: string;
  category: 'Furniture' | 'Barrier' | 'Special_Device';
  solid: boolean;
}

export const CRAFTED_OBSTACLES: Record<string, CraftedObstacleItem> = {
  DishwasherInsulatedPipe: {
    id: 'dishwasher_insulated_pipe',
    name: 'North Wall Insulated Hot Water Pipe with Red Valve',
    category: 'Special_Device',
    solid: true,
  },
  SkyRampTarcistZone: {
    id: 'sky_ramp_tarcist_zone',
    name: '19.5ft Tarcist Teleportation Sky Ramp Zone',
    category: 'Barrier',
    solid: false,
  },
  CellarRampTarcistZone: {
    id: 'cellar_ramp_tarcist_zone',
    name: '19.5ft x 50ft Deepened Tarcist Teleportation Cellar Ramp Zone',
    category: 'Barrier',
    solid: false,
  },
  CellarEntranceSquareMirror: {
    id: 'cellar_entrance_square_mirror',
    name: 'Square Mirror on Exterior Wall of Cellar Ramp Entrance (X20, Y1320-1340)',
    category: 'Barrier',
    solid: true,
  },
};

export default CRAFTED_OBSTACLES;
