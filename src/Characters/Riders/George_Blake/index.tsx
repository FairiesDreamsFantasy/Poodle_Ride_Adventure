/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { RiderCharacter } from "@/src/types";
import { GEORGE_COLORS } from "./Animations/Color_Palette";
import { GEORGE_DESCRIPTION } from "./Description";
import { GEORGE_GENERAL_CONFIG } from "./General";
import { GeorgePOV, GEORGE_POV } from "./POV";

export const GEORGE_BLAKE: RiderCharacter = {
  id: "george",
  name: "George Blake",
  skinColor: GEORGE_COLORS.skin,
  ethnicity: "Black/African-American (Rastafari only)",
  gender: "male",
  hair: "short black dreadlocks",
  outfit: "gold onesie with yellow honeycomb pattern (2.5in hexagons, 0.005in black borders) and red crown",
  shoes: "green shoes resembling vegetation",
  height: "4 feet and 4 inches",
  heritage: "Babylon-Free, Rastafari",
  category: "primary",
  isBabylonFree: true,
  isCompactRider: true,
  povSpec: GEORGE_POV,
};

export const GEORGE = GEORGE_BLAKE;
export { GEORGE_COLORS, GEORGE_DESCRIPTION, GEORGE_GENERAL_CONFIG, GeorgePOV, GEORGE_POV };
