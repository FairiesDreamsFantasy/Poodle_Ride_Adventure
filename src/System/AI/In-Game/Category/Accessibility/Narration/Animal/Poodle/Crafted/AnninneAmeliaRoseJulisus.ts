/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { POODLE_CORE } from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/General';

export const ANNINNE_AMELIA_MOUNT_PROFILE = {
  id: 'anninne_amelia_rose_julisus',
  name: POODLE_CORE.identity.name,
  category: 'Crafted' as const,
  defaultBarkType: 'BOW' as const,
  shortDescription: POODLE_CORE.identity.description,
  fullDescription: `${POODLE_CORE.identity.description} ${POODLE_CORE.design.appearance}`,
};

export function compileAnninneAmeliaNarration(): string {
  return `${POODLE_CORE.identity.name} is a massive red-orange crafted poodle standing ${POODLE_CORE.design.dimensions.shoulderHeightFeet} feet at the shoulder (${POODLE_CORE.design.dimensions.totalHeightNoTiaraFeet} feet without her tiara, ${POODLE_CORE.design.dimensions.totalHeightFeet} feet with her 12-inch golden tiara), ${POODLE_CORE.design.dimensions.lengthFeet} feet long and ${POODLE_CORE.design.dimensions.widthInches} inches wide. She has a warm, dry red-orange rounded nose with mirror shine, shiny blue eyes, long thick wavy red-orange hair, shiny tan skin, rounded paws with dark red-orange pads, a gold collar with rainbow-bordered green and red diamonds and a horizontal diamond charm, and a 3-foot tail at a precise 45-degree angle.`;
}
