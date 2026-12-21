/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Nybinghi Rhythm
 * Migrated from Gallop_Sounds_List/N/Nybinghi_Rhythm into Category/Animal/Dog/Poodle/Movement/Gallop/Nybinghi_Rhythm.
 */

export const NYBINGHI_RHYTHM_DESCRIPTION =
  'A deep, resonant gallop rhythm inspired by Nybinghi drumming.';

export function playNybinghiRhythm(
  ctx: AudioContext,
  playThump: (time: number, vol: number, pitch: number) => void
) {
  const now = ctx.currentTime;
  playThump(now, 0.4, 40);
  playThump(now + 0.15, 0.3, 45);
  playThump(now + 0.3, 0.5, 35);
}
