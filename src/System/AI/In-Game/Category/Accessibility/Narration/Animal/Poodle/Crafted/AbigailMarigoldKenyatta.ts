/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { POODLE_CORE } from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/General';

export const ABIGAIL_MOUNT_PROFILE = {
  id: 'abigail_marigold_kenyatta',
  name: POODLE_CORE.identity.name,
  category: 'Crafted' as const,
  defaultBarkType: 'BOW' as const,
  shortDescription: POODLE_CORE.identity.description,
  fullDescription: `${POODLE_CORE.identity.description} ${POODLE_CORE.design.appearance}`,
};

export function compileAbigailNarration(): string {
  return `${POODLE_CORE.identity.name} is an elegant marigold-cream crafted ally poodle standing 5 feet 3 inches at the shoulder and ${POODLE_CORE.design.dimensions.lengthFeet} feet long. She has a slender athletic head form, royal blue eyes, peach skin, a warm dry pink nose with mirror shine and no nostrils, a rose-gold tiara with floral white decorations and a pink flower gem, a rose-gold embossed diamond collar, and a precision 300ms 1-2-3 gallop rhythm.`;
}
