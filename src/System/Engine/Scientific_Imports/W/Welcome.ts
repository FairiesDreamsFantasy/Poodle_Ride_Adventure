/**
 * Welcome and introductory messages for Poodle Ride Adventure.
 * Part of the "W" section of the modular Imports library.
 */

import type { RiderCharacter } from '@/src/types';
import { WelcomeMessageEngine } from '@/src/System/AI/In-Game/Category/Accessibility/Narration/Welcome_Message';

export const WELCOME_MESSAGE = WelcomeMessageEngine.compileWelcomeMessage({
  characterName: 'Fairy-Rider',
  ridingAnimal: 'Abigay Rose Kone',
});

export function getDynamicWelcomeMessage(
  characterName: string,
  ridingAnimal: string,
  options?: {
    riderProfile?: RiderCharacter | null;
    area?: string;
    keyboardLayout?: 'Cedella' | 'Standard' | 'Arden Denis';
  }
): string {
  return WelcomeMessageEngine.compileWelcomeMessage({
    characterName,
    ridingAnimal,
    riderProfile: options?.riderProfile,
    area: options?.area,
    keyboardLayout: options?.keyboardLayout,
  });
}

