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
  category: 'Uncategorized' as const,
  defaultBarkType: 'NonElegant' as const,
  shortDescription: OLGA_OLIVIA_DESCRIPTION,
  fullDescription: OLGA_OLIVIA_DESCRIPTION,
};

export function compileOlgaOliviaNarration(): string {
  return `${POODLE_CORE.identity.name}, an uncategorized ${POODLE_CORE.design.dimensions.shoulderHeightFeet}-foot-tall Babylonian real-world poodle standing ${POODLE_CORE.design.dimensions.totalHeightFeet} feet total and ${POODLE_CORE.design.dimensions.bodyLengthFeet} feet long. ${OLGA_OLIVIA_DESCRIPTION} She uses her own ordinary real-world poodle sound system, fixed Set Gait System, non-crafted jump system, and isolated 2-D, Simulated 3-D, and 3-D animations—never sharing crafted or classic elegant systems.`;
}
