/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';

export const EDWARD_NARRATION_PROFILE: RiderCharacter = {
  id: 'edward',
  name: 'Edward',
  gender: 'male',
  ethnicity: 'Black (Rastafari)',
  height: '6 feet and 1 inch',
  heritage: 'Babylon-Free, Rastafarian',
  hair: 'Red hair',
  outfit: 'Green onesie with yellow horizontal stripes and football helmet',
  shoes: 'White boots',
  category: 'Babylon-Free',
  isBabylonFree: true,
  description: 'Edward is a courageous Babylon-Free Rastafarian rider standing 6 feet 1 inch tall.',
};

export function compileEdwardNarration(rider: Partial<RiderCharacter> = EDWARD_NARRATION_PROFILE): string {
  const r = { ...EDWARD_NARRATION_PROFILE, ...rider };
  return `You as ${r.name}. Height: ${r.height}. Ethnicity: ${r.ethnicity}. Heritage: ${r.heritage}. Hair: ${r.hair}. Outfit: ${r.outfit}. Footwear: ${r.shoes}.`;
}
