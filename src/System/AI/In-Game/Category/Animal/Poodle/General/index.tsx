/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import * as CraftedAI from '@/src/System/AI/In-Game/Category/Animal/Poodle/Crafted/General';
import { compileClassicWhitePoodleNarration } from '@/src/System/AI/In-Game/Category/Accessibility/Narration/Animal/Poodle/Classic';
import { compileOlgaOliviaNarration } from '@/src/System/AI/In-Game/Category/Accessibility/Narration/Animal/Poodle/Uncategorized';

export * from '@/src/System/AI/In-Game/Category/Animal/Poodle/Crafted/index.tsx';
export * from '@/src/System/AI/In-Game/Category/Animal/Poodle/Classic/index.tsx';
export * from '@/src/System/AI/In-Game/Category/Animal/Poodle/Crafted_and_Classic';

export const handlePoodleAboutAI = (
  id: string,
  speak: (t: string, l?: string) => void
): void => {
  switch (id) {
    case 'abigay_rose_kone':
      CraftedAI.handleAbigayRoseKoneAboutAI(speak);
      break;
    case 'anninne_amelia_rose_julisus':
      CraftedAI.handleAnninneAmeliaRoseJulisusAboutAI(speak);
      break;
    case 'dymond_daisy_qin_reynolds':
      CraftedAI.handleDymondDaisyQinReynoldsAboutAI(speak);
      break;
    case 'abigail_marigold_kenyatta':
      CraftedAI.handleAbigailMarigoldKenyattaAboutAI(speak);
      break;
    case 'white_poodle':
      speak(compileClassicWhitePoodleNarration(), 'EN_US');
      break;
    case 'olga_olivia':
      speak(compileOlgaOliviaNarration(), 'EN_US');
      break;
    default:
      speak("A majestic poodle companion.", 'EN_US');
      break;
  }
};
