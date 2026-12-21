/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { getPoodleBodyWidth } from '../../General';

/**
 * Body Width Disambiguation Logic
 */
export function disambiguateBodyWidth(name: string): number | null {
  return getPoodleBodyWidth(name);
}
