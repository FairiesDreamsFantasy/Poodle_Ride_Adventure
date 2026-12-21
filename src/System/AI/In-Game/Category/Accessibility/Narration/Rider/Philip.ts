/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';

export const PHILIP_NARRATION_PROFILE: RiderCharacter = {
  id: 'philip',
  name: 'Philip',
  gender: 'male',
  ethnicity: 'Black',
  height: '5 feet and 9 inches',
  heritage: 'Ally Rider (Uncategorized)',
  hair: 'Short natural dark hair',
  outfit: 'Steel-blue and cadet-blue riding tunic',
  shoes: 'Dark riding boots',
  category: 'Uncategorized',
  isBabylonFree: false,
  description: 'Philip is an ally rider character currently listed under the Uncategorized rider group.',
};

export function compilePhilipNarration(rider: Partial<RiderCharacter> = PHILIP_NARRATION_PROFILE): string {
  const r = { ...PHILIP_NARRATION_PROFILE, ...rider };
  return `You as ${r.name}. Height: ${r.height}. Ethnicity: ${r.ethnicity}. Heritage: ${r.heritage}. Hair: ${r.hair}. Outfit: ${r.outfit}. Footwear: ${r.shoes}.`;
}
