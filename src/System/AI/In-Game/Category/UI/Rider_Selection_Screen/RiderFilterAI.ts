/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RiderCharacter } from '@/src/types';
import { RIDER_CHARACTERS } from '@/src/Characters/Riders/Index';

export class RiderFilterAI {
  public static getBabylonFreeRiders(): RiderCharacter[] {
    return RIDER_CHARACTERS.filter(r => r.isBabylonFree !== false);
  }

  public static getNotYetCategorizedRiders(): RiderCharacter[] {
    // Uncategorized characters such as Philip (strictly isolating Babylonian characters)
    return [
      {
        id: "philip",
        name: "Philip",
        skinColor: "#3b2219",
        ethnicity: "Human",
        gender: "male",
        hair: "dark hair",
        outfit: "casual attire",
        shoes: "boots",
        height: "5 feet and 9 inches",
        heritage: "Adventurer",
        category: "not_yet_categorized"
      }
    ];
  }
}
