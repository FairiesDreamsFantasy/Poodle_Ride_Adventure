/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';

export const PRISCILLA_NARRATION_PROFILE: RiderCharacter = {
  id: 'priscilla',
  name: 'Priscilla',
  gender: 'female',
  ethnicity: 'Vanity House Resident',
  height: '5 feet and 7 inches',
  heritage: 'Babylonian (Vanity House)',
  hair: 'Brown asymmetrical bob cut',
  outfit: 'Yellow vanity dress with slanted brown stripes, gray and purple belt borders, and black jeans',
  shoes: 'Yellow shoes',
  category: 'Uncategorized',
  isBabylonFree: false,
  description: 'Priscilla is a Babylonian rider from Vanity House who partners with Olga-Olivia.',
};

export function compilePriscillaNarration(rider: Partial<RiderCharacter> = PRISCILLA_NARRATION_PROFILE): string {
  const r = { ...PRISCILLA_NARRATION_PROFILE, ...rider };
  return `You as ${r.name}. Height: ${r.height}. Heritage: ${r.heritage}. Hair: ${r.hair}. Outfit: ${r.outfit}. Footwear: ${r.shoes}.`;
}
