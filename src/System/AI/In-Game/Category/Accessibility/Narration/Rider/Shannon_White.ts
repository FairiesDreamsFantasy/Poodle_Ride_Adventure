/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';

export const SHANNON_WHITE_NARRATION_PROFILE: RiderCharacter = {
  id: 'shannon_white',
  name: 'Shannon White',
  gender: 'female',
  ethnicity: 'White (mother) or Black (father)',
  height: '5 feet and 11.5 inches',
  heritage: 'Babylon-Free, Rastafari',
  hair: 'Blond',
  outfit: 'Large blue Cinderella-style gown with white apron, matching onesie beneath, silver moon tiara with 3-inch white-gold gem, and diamond necklace with circular silver charm',
  shoes: 'White boots',
  category: 'Babylon-Free',
  isBabylonFree: true,
  description: 'Shannon White (Lunar Empress) is a Babylon-Free Rastafarian rider standing 5 feet 11.5 inches tall, wife to Sean White.',
};

export function compileShannonWhiteNarration(rider: Partial<RiderCharacter> = SHANNON_WHITE_NARRATION_PROFILE): string {
  const r = { ...SHANNON_WHITE_NARRATION_PROFILE, ...rider };
  return `You as ${r.name}. Height: ${r.height}. Ethnicity: ${r.ethnicity}. Heritage: ${r.heritage}. Hair: ${r.hair}. Outfit: ${r.outfit}. Footwear: ${r.shoes}.`;
}
