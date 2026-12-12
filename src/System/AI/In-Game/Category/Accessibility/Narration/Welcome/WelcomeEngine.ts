/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getPoodleNarration } from '../Animal/Poodle';
import { RIDER_CHARACTERS } from '@/src/Characters/Riders/Index';
import { RiderNarrationEngine } from '../Riders/Profile';

export class DynamicWelcomeEngine {
  public static compileDynamicWelcome(characterName: string, ridingAnimal: string): string {
    const matchedRider = RIDER_CHARACTERS.find(
      r => r.name.toLowerCase() === characterName.toLowerCase() || (r.id && r.id.toLowerCase() === characterName.toLowerCase())
    );
    const riderTitle = matchedRider ? matchedRider.name : characterName || "Fairy-Rider";
    const mountProfile = getPoodleNarration(ridingAnimal);
    const mountBio = mountProfile ? mountProfile.fullBio : `You are riding ${ridingAnimal}.`;

    const instructions = "Use the arrow keys to move. The 'UP' key goes forward, the 'Left' and 'Right' keys are used for turning left or right, and the 'Down' key is used to go reverse. Your space bar is used for jumping. Press 'S' to hear her elegant bark, 'H' to confirm your love, 'P' to pet her, 'L' to lean, 'C' to grasp her collar, 'T' to toggle between Rider View and POV View, and Shift-R to hear your rider profile.";

    return `Welcome to Poodle Ride Adventure! You are ${riderTitle}, riding your partner ${ridingAnimal}. You are in a grand foyer with 45-foot ceilings and pink and white checked ceramic flooring. ${mountBio} ${instructions}`;
  }
}

export default DynamicWelcomeEngine;
