/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { POODLE_CORE } from '@/src/Characters/Poodles/Abigay_Rose_Kone/General';

export const ABIGAY_MOUNT_PROFILE = {
  id: 'abigay_rose_kone',
  name: POODLE_CORE.identity.name,
  category: 'Crafted' as const,
  defaultBarkType: 'BOW' as const,
  shortDescription: POODLE_CORE.identity.description,
  fullDescription: `${POODLE_CORE.design.appearance} ${POODLE_CORE.identity.rastafarian} ${POODLE_CORE.identity.onlyDog}`,
};

export function compileAbigayNarration(): string {
  return `${POODLE_CORE.identity.name} is a massive white crafted poodle standing ${POODLE_CORE.design.dimensions.shoulderHeightFeet} feet tall at the shoulder (${POODLE_CORE.design.dimensions.headHeightFeet} feet at her head, ${POODLE_CORE.design.dimensions.totalHeightFeet} feet total with her pink tiara), ${POODLE_CORE.design.dimensions.lengthFeet} feet long and ${POODLE_CORE.design.dimensions.widthInches} inches wide. She has a warm, dry cartoon pink button nose, shiny blue eyes, refined peach skin with subtle shine, a pink collar with horizontal white diamonds and a large diamond charm, and a 3-foot diagonal spring-wagging tail. She opposes Babylon and is designed only for riding.`;
}
