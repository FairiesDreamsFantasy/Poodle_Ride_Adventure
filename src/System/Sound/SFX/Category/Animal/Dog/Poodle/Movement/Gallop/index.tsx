/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from './400ms';
export * from './300ms';
export * from './Nybinghi_Rhythm';

import { SoundContext } from '@/src/System/Sound/SoundContext';

export async function playPoodleGallop(
  context: SoundContext,
  area: string = 'Foyer',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  animal: string = 'Abigay Rose Kone'
) {
  await context.playWithSynth('playPoodleGallop', area, x, y, z, animal);
}
