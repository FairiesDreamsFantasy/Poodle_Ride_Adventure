/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { POODLE_CORE } from '@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds/General';

export const DYMOND_MOUNT_PROFILE = {
  id: 'dymond_daisy_qin_reynolds',
  name: POODLE_CORE.identity.name,
  category: 'Crafted' as const,
  defaultBarkType: 'BOW' as const,
  shortDescription: POODLE_CORE.identity.description,
  fullDescription: `${POODLE_CORE.identity.description} ${POODLE_CORE.design.appearance}`,
};

export function compileDymondNarration(): string {
  return `${POODLE_CORE.identity.name} is a special light-yellow crafted course poodle standing 5 feet 5 inches at the shoulder and ${POODLE_CORE.design.dimensions.lengthFeet} feet long. She has green eyes, peach skin with a 10% slight yellowish undertone, a warm dry dark-pink nose with mirror shine and no nostrils, a glowing heart-gem tiara, a dynamic collar with a horizontal diamond charm, dark-pink paw pads, and a ${POODLE_CORE.design.dimensions.tailLengthInches}-inch tail with a ${POODLE_CORE.design.dimensions.tailBallDiameterInches}-inch ball tip.`;
}
