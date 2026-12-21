/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';

export const SEAN_WHITE_NARRATION_PROFILE: RiderCharacter = {
  id: 'sean_white',
  name: 'Sean White',
  gender: 'male',
  ethnicity: 'Black (Rastafari only)',
  height: '3 feet and 3 inches',
  heritage: 'Babylon-Free, Rastafari',
  hair: 'Brown',
  outfit: 'White and indigo onesie with 1.1cm thick horizontal indigo stripes, white socks, and yellow hat',
  shoes: 'Orange boots',
  category: 'Babylon-Free',
  isBabylonFree: true,
  isCompactRider: true,
  description: 'Sean White is a Babylon-Free Rastafarian farmer standing 3 feet 3 inches tall, husband to Shannon White.',
};

export function compileSeanWhiteNarration(rider: Partial<RiderCharacter> = SEAN_WHITE_NARRATION_PROFILE): string {
  const r = { ...SEAN_WHITE_NARRATION_PROFILE, ...rider };
  return `You as ${r.name}. Height: ${r.height}. Ethnicity: ${r.ethnicity}. Heritage: ${r.heritage}. Hair: ${r.hair}. Outfit: ${r.outfit}. Footwear: ${r.shoes}.`;
}
