/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SoundContext } from '@/src/System/Sound/SoundContext';

export async function playPoodleGallop300ms(
  context: SoundContext,
  area: string = 'Foyer',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  animal: string = 'Abigail Marigold Kenyatta'
) {
  await context.playWithSynth('playPoodleGallop', area, x, y, z, animal);
}
