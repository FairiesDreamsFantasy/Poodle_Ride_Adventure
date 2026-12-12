/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ABIGAY_NARRATION_PROFILE } from './Abigay';
import { ANNINNE_AMELIA_NARRATION_PROFILE } from './AnninneAmelia';
import { ABIGAIL_NARRATION_PROFILE } from './Abigail';
import { DYMOND_NARRATION_PROFILE } from './Dymond';

export const CRAFTED_POODLE_NARRATIONS = {
  'Abigay Rose Kone': ABIGAY_NARRATION_PROFILE,
  'Anninne-Amelia Rose Julisus': ANNINNE_AMELIA_NARRATION_PROFILE,
  'Abigail Marigold Kenyatta': ABIGAIL_NARRATION_PROFILE,
  'Dymond Daisy Qin-Reynolds': DYMOND_NARRATION_PROFILE
};

export function getCraftedPoodleNarration(name: string) {
  if (name.includes('Anninne')) return ANNINNE_AMELIA_NARRATION_PROFILE;
  if (name.includes('Abigail')) return ABIGAIL_NARRATION_PROFILE;
  if (name.includes('Dymond')) return DYMOND_NARRATION_PROFILE;
  return ABIGAY_NARRATION_PROFILE;
}
