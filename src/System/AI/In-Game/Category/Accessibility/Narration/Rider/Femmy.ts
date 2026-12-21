/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';

export const FEMMY_NARRATION_PROFILE: RiderCharacter = {
  id: 'femmy',
  name: 'Femmy',
  gender: 'female',
  ethnicity: 'Black',
  height: '3 feet and 11 inches',
  heritage: 'Babylon-Free, Rastafari',
  hair: 'Red hair',
  outfit: 'Beige onesie with black horizontal stripes and rainbow circles',
  shoes: 'Flat yellow shoes',
  category: 'Babylon-Free',
  isBabylonFree: true,
  isCompactRider: true,
  description: 'Femmy is a compact Babylon-Free Rastafarian rider standing 3 feet 11 inches tall, a food safety advocate and circus artist.',
};

export function compileFemmyNarration(rider: Partial<RiderCharacter> = FEMMY_NARRATION_PROFILE): string {
  const r = { ...FEMMY_NARRATION_PROFILE, ...rider };
  return `You as ${r.name}. Height: ${r.height}. Ethnicity: ${r.ethnicity}. Heritage: ${r.heritage}. Hair: ${r.hair}. Outfit: ${r.outfit}. Footwear: ${r.shoes}.`;
}
