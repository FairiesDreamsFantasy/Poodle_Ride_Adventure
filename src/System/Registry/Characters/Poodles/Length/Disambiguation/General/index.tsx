/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { getPoodleLength } from '../../General';

/**
 * Length Disambiguation Logic
 */
export function disambiguateLength(name: string): number | null {
  return getPoodleLength(name);
}
