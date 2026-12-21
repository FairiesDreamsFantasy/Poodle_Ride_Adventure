/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { hasBallTip } from '../../General';

/**
 * Ball-Tip Disambiguation Logic
 */
export function disambiguateBallTip(name: string): boolean {
  return hasBallTip(name);
}
