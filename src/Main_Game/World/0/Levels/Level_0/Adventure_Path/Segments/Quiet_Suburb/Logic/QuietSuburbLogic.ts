/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export const QUIET_SUBURB_SEGMENT = {
  name: "Quiet_Suburb",
  length: 5280, // 1 mile in feet
  width: 20,
  canTurn: false,
  canJump: true,
  surface: 'Hard',
  isIndoors: false,
  lighting: 'Normal',
  texture: 'Tracked path',
  barriers: true,
  obstacles: [] // USER: No obstacles to jump over
};
