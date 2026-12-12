/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CLASSIC_WHITE_POODLE_NARRATION_PROFILE } from './WhitePoodle';

export const CLASSIC_POODLE_NARRATIONS = {
  'Classic White Poodle': CLASSIC_WHITE_POODLE_NARRATION_PROFILE,
  'White Poodle': CLASSIC_WHITE_POODLE_NARRATION_PROFILE
};

export function getClassicPoodleNarration(name: string) {
  return CLASSIC_WHITE_POODLE_NARRATION_PROFILE;
}
