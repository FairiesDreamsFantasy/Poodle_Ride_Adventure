/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { CLASSIC_WHITE_POODLE_MOUNT_PROFILE, compileClassicWhitePoodleNarration } from './ClassicWhitePoodle';

export {
  CLASSIC_WHITE_POODLE_MOUNT_PROFILE,
  compileClassicWhitePoodleNarration,
};

export function compileClassicPoodleNarration(animalName: string): string | null {
  const normalized = (animalName || '').toLowerCase().trim();
  if (normalized === 'white poodle' || normalized === 'classic white poodle' || normalized === 'white_poodle') {
    return compileClassicWhitePoodleNarration();
  }
  return null;
}
