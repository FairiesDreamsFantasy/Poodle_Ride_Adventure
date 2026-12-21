/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { RiderCharacter } from "@/src/types";
import { SEAN_WHITE_GENERAL_CONFIG, SEAN_GENERAL_CONFIG } from "./General";
import { SEAN_WHITE_COLORS, SEAN_WHITE_POV, SeanWhitePOV } from "./POV";

export const SEAN_WHITE: RiderCharacter = {
  id: "sean_white",
  name: "Sean White",
  skinColor: SEAN_WHITE_COLORS.skin,
  ethnicity: "Black (Rastafari only)",
  gender: "male",
  hair: "Brown",
  outfit: "White and indigo onesie with 1.1cm thick horizontal indigo stripes, white socks, and yellow hat",
  shoes: "Orange boots",
  height: "3 feet and 3 inches",
  heritage: "Babylon-Free, Rastafari",
  category: "primary",
  isBabylonFree: true,
  isCompactRider: true,
  povSpec: SEAN_WHITE_POV,
};

export const SEAN = SEAN_WHITE;
export { SEAN_WHITE_GENERAL_CONFIG, SEAN_GENERAL_CONFIG, SEAN_WHITE_COLORS, SEAN_WHITE_POV, SeanWhitePOV };
