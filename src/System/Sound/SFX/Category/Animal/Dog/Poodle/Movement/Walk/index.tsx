/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from './Slow';
export * from './Very_Slow';

import { SoundContext } from '@/src/System/Sound/SoundContext';

export async function playPoodleWalk(
  context: SoundContext,
  area: string = 'Foyer',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  animal: string = 'Abigay Rose Kone'
) {
  await context.playWithSynth('playPoodleWalk', area, x, y, z, animal);
}
