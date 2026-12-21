/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { getPoodleHeadWidth } from '../../General';

/**
 * Head Width Disambiguation Logic
 */
export function disambiguateHeadWidth(name: string): number | null {
  return getPoodleHeadWidth(name);
}
