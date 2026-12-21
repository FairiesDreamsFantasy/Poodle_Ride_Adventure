/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RiderCharacter } from '@/src/types';
import { FAIRY_RIDER_NARRATION_PROFILE, compileFairyRiderNarration } from './Fairy_Rider';
import { MARY_NARRATION_PROFILE, compileMaryNarration } from './Mary';
import { EDWARD_NARRATION_PROFILE, compileEdwardNarration } from './Edward';
import { GEORGE_BLAKE_NARRATION_PROFILE, compileGeorgeBlakeNarration } from './George_Blake';
import { ANGELA_BLAKE_NARRATION_PROFILE, compileAngelaBlakeNarration } from './Angela_Blake';
import { SEAN_WHITE_NARRATION_PROFILE, compileSeanWhiteNarration } from './Sean_White';
import { SHANNON_WHITE_NARRATION_PROFILE, compileShannonWhiteNarration } from './Shannon_White';
import { FEMMY_NARRATION_PROFILE, compileFemmyNarration } from './Femmy';
import { PHILIP_NARRATION_PROFILE, compilePhilipNarration } from './Philip';
import { PRISCILLA_NARRATION_PROFILE, compilePriscillaNarration } from './Priscilla';

export {
  FAIRY_RIDER_NARRATION_PROFILE,
  compileFairyRiderNarration,
  MARY_NARRATION_PROFILE,
  compileMaryNarration,
  EDWARD_NARRATION_PROFILE,
  compileEdwardNarration,
  GEORGE_BLAKE_NARRATION_PROFILE,
  compileGeorgeBlakeNarration,
  ANGELA_BLAKE_NARRATION_PROFILE,
  compileAngelaBlakeNarration,
  SEAN_WHITE_NARRATION_PROFILE,
  compileSeanWhiteNarration,
  SHANNON_WHITE_NARRATION_PROFILE,
  compileShannonWhiteNarration,
  FEMMY_NARRATION_PROFILE,
  compileFemmyNarration,
  PHILIP_NARRATION_PROFILE,
  compilePhilipNarration,
  PRISCILLA_NARRATION_PROFILE,
  compilePriscillaNarration,
};

const RIDER_PROFILE_MAP: Record<string, { profile: RiderCharacter; compile: (r?: Partial<RiderCharacter>) => string }> = {
  'fairy-rider': { profile: FAIRY_RIDER_NARRATION_PROFILE, compile: compileFairyRiderNarration },
  'mary': { profile: MARY_NARRATION_PROFILE, compile: compileMaryNarration },
  'edward': { profile: EDWARD_NARRATION_PROFILE, compile: compileEdwardNarration },
  'george': { profile: GEORGE_BLAKE_NARRATION_PROFILE, compile: compileGeorgeBlakeNarration },
  'george blake': { profile: GEORGE_BLAKE_NARRATION_PROFILE, compile: compileGeorgeBlakeNarration },
  'angela': { profile: ANGELA_BLAKE_NARRATION_PROFILE, compile: compileAngelaBlakeNarration },
  'angela blake': { profile: ANGELA_BLAKE_NARRATION_PROFILE, compile: compileAngelaBlakeNarration },
  'sean_white': { profile: SEAN_WHITE_NARRATION_PROFILE, compile: compileSeanWhiteNarration },
  'sean white': { profile: SEAN_WHITE_NARRATION_PROFILE, compile: compileSeanWhiteNarration },
  'sean': { profile: SEAN_WHITE_NARRATION_PROFILE, compile: compileSeanWhiteNarration },
  'shannon_white': { profile: SHANNON_WHITE_NARRATION_PROFILE, compile: compileShannonWhiteNarration },
  'shannon white': { profile: SHANNON_WHITE_NARRATION_PROFILE, compile: compileShannonWhiteNarration },
  'shannon': { profile: SHANNON_WHITE_NARRATION_PROFILE, compile: compileShannonWhiteNarration },
  'femmy': { profile: FEMMY_NARRATION_PROFILE, compile: compileFemmyNarration },
  'philip': { profile: PHILIP_NARRATION_PROFILE, compile: compilePhilipNarration },
  'priscilla': { profile: PRISCILLA_NARRATION_PROFILE, compile: compilePriscillaNarration },
};

export class RiderNarrationEngine {
  public static resolveRiderProfile(riderOrName: string | RiderCharacter): RiderCharacter {
    if (typeof riderOrName !== 'string' && riderOrName) {
      const key = (riderOrName.id || riderOrName.name || '').toLowerCase().trim();
      const matched = RIDER_PROFILE_MAP[key] || RIDER_PROFILE_MAP[(riderOrName.name || '').toLowerCase().trim()];
      return matched ? { ...matched.profile, ...riderOrName } : riderOrName;
    }
    const key = String(riderOrName || 'Fairy-Rider').toLowerCase().trim();
    const matched = RIDER_PROFILE_MAP[key];
    if (matched) return matched.profile;
    return FAIRY_RIDER_NARRATION_PROFILE;
  }

  public static compileRiderPersonProfile(riderOrName: string | RiderCharacter): string {
    if (typeof riderOrName !== 'string' && riderOrName) {
      const key = (riderOrName.id || riderOrName.name || '').toLowerCase().trim();
      const byName = (riderOrName.name || '').toLowerCase().trim();
      const matched = RIDER_PROFILE_MAP[key] || RIDER_PROFILE_MAP[byName];
      if (matched) {
        return matched.compile(riderOrName);
      }
      const height = riderOrName.height ? ` Height: ${riderOrName.height}.` : '';
      const ethnicity = riderOrName.ethnicity ? ` Ethnicity: ${riderOrName.ethnicity}.` : '';
      const heritage = riderOrName.heritage ? ` Heritage: ${riderOrName.heritage}.` : '';
      const hair = riderOrName.hair ? ` Hair: ${riderOrName.hair}.` : '';
      const outfit = riderOrName.outfit ? ` Outfit: ${riderOrName.outfit}.` : '';
      const shoes = riderOrName.shoes ? ` Footwear: ${riderOrName.shoes}.` : '';
      return `You as ${riderOrName.name || 'Rider'}.${height}${ethnicity}${heritage}${hair}${outfit}${shoes}`;
    }

    const key = String(riderOrName || 'Fairy-Rider').toLowerCase().trim();
    const matched = RIDER_PROFILE_MAP[key];
    if (matched) {
      return matched.compile();
    }
    return `You as ${riderOrName}.`;
  }
}
