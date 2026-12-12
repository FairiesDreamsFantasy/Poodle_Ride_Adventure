/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RiderCharacter } from '@/src/types';

export class RiderNarrationEngine {
  /**
   * Generates a description for the chosen Rider.
   * Standardized to use "You as" prefix before rider name.
   */
  public static compileRiderPersonProfile(rider: RiderCharacter | null | undefined): string {
    if (!rider) {
      return "You as Fairy-Rider. Height: 5 feet and 4 inches. Ethnicity: Black person. Heritage: Rastafarian. Hair: black hair. Outfit: blue onesie. Footwear: black shoes.";
    }
    const name = rider.name || "Rider";
    const height = rider.height ? ` Height: ${rider.height}.` : "";
    const ethnicity = rider.ethnicity ? ` Ethnicity: ${rider.ethnicity}.` : "";
    const heritage = rider.heritage ? ` Heritage: ${rider.heritage}.` : "";
    const hair = rider.hair ? ` Hair: ${rider.hair}.` : "";
    const outfit = rider.outfit ? ` Outfit: ${rider.outfit}.` : "";
    const shoes = rider.shoes ? ` Footwear: ${rider.shoes}.` : "";
    return `You as ${name}.${height}${ethnicity}${heritage}${hair}${outfit}${shoes}`;
  }
}

export default RiderNarrationEngine;
