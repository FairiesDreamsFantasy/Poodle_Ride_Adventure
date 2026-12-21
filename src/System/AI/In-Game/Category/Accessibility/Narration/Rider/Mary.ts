/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';

export const MARY_NARRATION_PROFILE: RiderCharacter = {
  id: 'mary',
  name: 'Mary',
  gender: 'Female',
  ethnicity: 'White / Caucasian',
  height: '6 feet and 3 inches',
  heritage: 'Babylon-Free, Rastafarian',
  hair: 'Long white hair',
  outfit: 'Pink onesie adorned with flower patterns',
  shoes: 'Flat silver shoes',
  category: 'Babylon-Free',
  isBabylonFree: true,
  description: 'Mary is a gentle Babylon-Free, Rastafarian rider standing 6 feet 3 inches tall, ported from Opossum Ride Adventure.',
};

export function compileMaryNarration(rider: Partial<RiderCharacter> = MARY_NARRATION_PROFILE): string {
  const r = { ...MARY_NARRATION_PROFILE, ...rider };
  return `You as ${r.name}. Height: ${r.height}. Ethnicity: ${r.ethnicity}. Heritage: ${r.heritage}. Hair: ${r.hair}. Outfit: ${r.outfit}. Footwear: ${r.shoes}.`;
}
