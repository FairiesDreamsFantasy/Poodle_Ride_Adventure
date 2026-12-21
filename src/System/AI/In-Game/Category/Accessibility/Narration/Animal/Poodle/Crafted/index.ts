/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ABIGAY_MOUNT_PROFILE, compileAbigayNarration } from './AbigayRoseKone';
import { ANNINNE_AMELIA_MOUNT_PROFILE, compileAnninneAmeliaNarration } from './AnninneAmeliaRoseJulisus';
import { DYMOND_MOUNT_PROFILE, compileDymondNarration } from './DymondDaisyQinReynolds';
import { ABIGAIL_MOUNT_PROFILE, compileAbigailNarration } from './AbigailMarigoldKenyatta';

export {
  ABIGAY_MOUNT_PROFILE,
  compileAbigayNarration,
  ANNINNE_AMELIA_MOUNT_PROFILE,
  compileAnninneAmeliaNarration,
  DYMOND_MOUNT_PROFILE,
  compileDymondNarration,
  ABIGAIL_MOUNT_PROFILE,
  compileAbigailNarration,
};

export function compileCraftedPoodleNarration(animalName: string): string | null {
  if (animalName === 'Abigay Rose Kone' || animalName === 'abigay_rose_kone') {
    return compileAbigayNarration();
  }
  if (animalName === 'Anninne-Amelia Rose Julisus' || animalName === 'anninne_amelia_rose_julisus') {
    return compileAnninneAmeliaNarration();
  }
  if (animalName === 'Dymond Daisy Qin-Reynolds' || animalName === 'dymond_daisy_qin_reynolds') {
    return compileDymondNarration();
  }
  if (animalName === 'Abigail Marigold Kenyatta' || animalName === 'abigail_marigold_kenyatta') {
    return compileAbigailNarration();
  }
  return null;
}
