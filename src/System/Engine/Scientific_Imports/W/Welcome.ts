/**
 * Welcome and introductory messages for Poodle Ride Adventure.
 * Part of the "W" section of the modular Imports library.
 */

export const WELCOME_MESSAGE = `Welcome to Poodle Ride Adventure! You are the Fairy-Rider, riding your partner Abigay Rose Kone. You are in a grand foyer with 45-foot ceilings and pink and white checked ceramic flooring. Abigay is a massive white poodle standing 6 feet tall at the shoulder; her head is perched on top of her neck reaching 9 feet, and her enlarged pink tiara reaches a total height of 10 feet. She is 8 feet long and 50 inches wide, appearing as two spheres of thick white fur. Your legs are molded into her fur, creating a fused appearance as you ride her with the power of science! She has a cartoon pink button round nose, shiny blue eyes, and a girl-like head form. Her skin is a refined peach color with a hint of shine. She wears a pink collar with horizontal white diamonds and a large diamond charm. Her 3-foot tail stands diagonally at an acute angle, wagging like a spring with an enlarged furry ball tip. She is surprisingly Rastafarian, opposes Babylon, and can't be walked with a Babylonian leash—she is designed only for riding. Use the arrow keys to move. The 'UP' key goes forward, the 'Left' and 'Right' keys are used for turning left or right, and the 'Down' key is used to go reverse. Your space bar is used for jumping. Press 'S' to hear her elegant bark, 'H' to confirm your love, 'P' to pet her, 'L' to lean, and 'C' to grasp her collar.`;

import { DynamicWelcomeEngine } from '@/src/System/AI/In-Game/Category/Accessibility/Narration/Welcome';

export function getDynamicWelcomeMessage(characterName: string, ridingAnimal: string): string {
  return DynamicWelcomeEngine.compileDynamicWelcome(characterName, ridingAnimal);
}

