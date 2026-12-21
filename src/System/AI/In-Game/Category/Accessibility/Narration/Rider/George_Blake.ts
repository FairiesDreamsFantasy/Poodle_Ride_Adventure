/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';

export const GEORGE_BLAKE_NARRATION_PROFILE: RiderCharacter = {
  id: 'george',
  name: 'George Blake',
  gender: 'Male',
  ethnicity: 'Black/African-American (Rastafari only)',
  height: '4 feet and 4 inches',
  heritage: 'Babylon-Free, Rastafari',
  hair: 'Short black dreadlocks',
  outfit: 'Gold onesie with yellow hexagonal beehive pattern (2.5-inch hexagons, 0.005-inch black borders) and red crown',
  shoes: 'Green shoes resembling vegetation',
  category: 'Babylon-Free',
  isBabylonFree: true,
  isCompactRider: true,
  description: 'George Blake is a skilled factory repair technician and Babylon-Free Rastafarian rider, husband to Angela Blake.',
};

export function compileGeorgeBlakeNarration(rider: Partial<RiderCharacter> = GEORGE_BLAKE_NARRATION_PROFILE): string {
  const r = { ...GEORGE_BLAKE_NARRATION_PROFILE, ...rider };
  return `You as ${r.name}. Height: ${r.height}. Ethnicity: ${r.ethnicity}. Heritage: ${r.heritage}. Hair: ${r.hair}. Outfit: ${r.outfit}. Footwear: ${r.shoes}.`;
}
