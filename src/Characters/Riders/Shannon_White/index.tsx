/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { RiderCharacter } from "@/src/types";
import { SHANNON_WHITE_GENERAL_CONFIG, SHANNON_GENERAL_CONFIG } from "./General";
import { SHANNON_WHITE_COLORS, SHANNON_WHITE_POV, ShannonWhitePOV } from "./POV";

export const SHANNON_WHITE: RiderCharacter = {
  id: "shannon_white",
  name: "Shannon White",
  skinColor: SHANNON_WHITE_COLORS.skin,
  ethnicity: "Biracial (White mother / Black father)",
  gender: "female",
  hair: "Blond",
  outfit:
    "Large Cinderella-style blue gown with white apron, matching onesie beneath (not visible), silver moon tiara with 3-inch white-gold gem, diamond necklace with circular silver charm",
  shoes: "White boots",
  height: "5 feet and 11.5 inches",
  heritage: "Babylon-Free, Rastafari",
  category: "primary",
  isBabylonFree: true,
  povSpec: SHANNON_WHITE_POV,
};

export const SHANNON = SHANNON_WHITE;
export {
  SHANNON_WHITE_GENERAL_CONFIG,
  SHANNON_GENERAL_CONFIG,
  SHANNON_WHITE_COLORS,
  SHANNON_WHITE_POV,
  ShannonWhitePOV,
};
