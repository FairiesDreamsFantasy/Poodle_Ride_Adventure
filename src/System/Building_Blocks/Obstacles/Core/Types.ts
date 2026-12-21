/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export interface Obstacle {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isJumpable: boolean;
}
