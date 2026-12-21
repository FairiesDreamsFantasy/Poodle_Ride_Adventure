/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from './A';
export * from './AA';

import { playPoodleBark } from '../index';

export async function playPoodleBarkClassic(
  contextState: any,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  area: string = 'Foyer',
  animal: string = 'Abigay Rose Kone'
) {
  return playPoodleBark(contextState, x, y, z, area, animal, 'Classic');
}
