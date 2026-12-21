/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  POODLE_CORE,
  OLGA_OLIVIA_DESCRIPTION,
} from '@/src/Characters/Poodles/Olga-Olivia_Jospehs/General';

export const OLGA_OLIVIA_MOUNT_PROFILE = {
  id: 'olga_olivia',
  name: POODLE_CORE.identity.name,
  category: 'Classic' as const,
  defaultBarkType: 'NonElegant' as const,
  shortDescription: OLGA_OLIVIA_DESCRIPTION,
  fullDescription: OLGA_OLIVIA_DESCRIPTION,
};

export function compileOlgaOliviaNarration(): string {
  return `${POODLE_CORE.identity.name}, a ${POODLE_CORE.design.dimensions.shoulderHeightFeet}-foot-tall Babylonian vanity poodle standing ${POODLE_CORE.design.dimensions.totalHeightFeet} feet total and ${POODLE_CORE.design.dimensions.bodyLengthFeet} feet long. ${OLGA_OLIVIA_DESCRIPTION} She uses chaotic non-elegant synthesis and never shares crafted or classic elegant rhythms.`;
}
