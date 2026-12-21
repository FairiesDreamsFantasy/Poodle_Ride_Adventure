/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export const TRENCH_PATH_SEGMENT = {
  name: "Trench_Path",
  length: 15840, // 3 miles in feet (previously Overpass)
  width: 20,
  canTurn: false,
  canJump: true,
  surface: 'Hard',
  isIndoors: false,
  lighting: 'Normal',
  texture: 'Tiled with tracks',
  barriers: true,
  obstacles: [] // USER: No obstacles to jump over
};
