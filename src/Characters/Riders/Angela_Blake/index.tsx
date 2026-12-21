/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { RiderCharacter } from "@/src/types";
import { ANGELA_COLORS } from "./Animations/Color_Palette";
import { ANGELA_DESCRIPTION } from "./Description";
import { ANGELA_GENERAL_CONFIG } from "./General";
import { AngelaPOV, ANGELA_POV } from "./POV";

export const ANGELA_BLAKE: RiderCharacter = {
  id: "angela",
  name: "Angela Blake",
  skinColor: ANGELA_COLORS.skin,
  ethnicity: "White (Rastafarian only)",
  gender: "female",
  hair: "long red hair",
  outfit:
    "large white dress resembling Cinderella's gown, pink apron, white onesie (not visible), gold tiara with diamond-shaped red gem",
  shoes: "flat white boots",
  height: "6 feet and 8 inches",
  heritage: "Babylon-Free, Rastafarian",
  category: "primary",
  isBabylonFree: true,
  povSpec: ANGELA_POV,
};

export const ANGELA = ANGELA_BLAKE;
export { ANGELA_COLORS, ANGELA_DESCRIPTION, ANGELA_GENERAL_CONFIG, AngelaPOV, ANGELA_POV };
