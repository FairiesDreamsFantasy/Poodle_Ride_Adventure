/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';

export const FAIRY_RIDER_NARRATION_PROFILE: RiderCharacter = {
  id: 'fairy-rider',
  name: 'Fairy-Rider',
  gender: 'female',
  ethnicity: 'Black / Rastafarian',
  height: '5 feet and 6 inches',
  heritage: 'Babylon-Free, Rastafarian',
  hair: 'Long dark wavy hair',
  outfit: 'Blue onesie with modest full-sleeve coverage',
  shoes: 'Flat comfortable riding shoes',
  category: 'Babylon-Free',
  isBabylonFree: true,
  description: 'Fairy-Rider, the original Rastafarian hero of Poodle Ride Adventure who partners with Abigay Rose Kone and crafted poodles while opposing Babylonian norms.',
};

export function compileFairyRiderNarration(rider: Partial<RiderCharacter> = FAIRY_RIDER_NARRATION_PROFILE): string {
  const r = { ...FAIRY_RIDER_NARRATION_PROFILE, ...rider };
  return `You as ${r.name}. Height: ${r.height}. Ethnicity: ${r.ethnicity}. Heritage: ${r.heritage}. Hair: ${r.hair}. Outfit: ${r.outfit}. Footwear: ${r.shoes}. ${r.description}`;
}
