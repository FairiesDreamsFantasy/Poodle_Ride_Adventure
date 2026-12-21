/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';

export const ANGELA_BLAKE_NARRATION_PROFILE: RiderCharacter = {
  id: 'angela',
  name: 'Angela Blake',
  gender: 'female',
  ethnicity: 'White (Rastafarian only)',
  height: '6 feet and 8 inches',
  heritage: 'Babylon-Free, Rastafarian',
  hair: 'Long red hair',
  outfit: 'Large white Cinderella-style gown with pink apron, white onesie beneath, and gold tiara with diamond-shaped red gem',
  shoes: 'Flat white boots',
  category: 'Babylon-Free',
  isBabylonFree: true,
  description: 'Angela Blake stands 6 feet 8 inches tall, a Babylon-Free Rastafarian rider and loving wife to George Blake.',
};

export function compileAngelaBlakeNarration(rider: Partial<RiderCharacter> = ANGELA_BLAKE_NARRATION_PROFILE): string {
  const r = { ...ANGELA_BLAKE_NARRATION_PROFILE, ...rider };
  return `You as ${r.name}. Height: ${r.height}. Ethnicity: ${r.ethnicity}. Heritage: ${r.heritage}. Hair: ${r.hair}. Outfit: ${r.outfit}. Footwear: ${r.shoes}.`;
}
