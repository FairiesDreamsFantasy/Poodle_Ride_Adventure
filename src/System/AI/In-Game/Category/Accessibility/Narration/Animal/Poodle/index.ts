/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export * from './Crafted';
export * from './Classic';

import { getCraftedPoodleNarration } from './Crafted';
import { getClassicPoodleNarration } from './Classic';

export function getPoodleNarration(name: string) {
  if (name.includes('Classic') || name === 'White Poodle') {
    return getClassicPoodleNarration(name);
  }
  return getCraftedPoodleNarration(name);
}
