/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { RiderCharacter } from "@/src/types";
import { MARY_COLORS } from "./Animations/Color_Palette";
import { MaryPOV, MARY_POV } from "./POV";
import { MARY_DESCRIPTION } from "./Description";
import { MARY_GENERAL_CONFIG } from "./General";

export const MARY: RiderCharacter = {
  id: "mary",
  name: "Mary",
  skinColor: MARY_COLORS.skin,
  ethnicity: "White / Caucasian",
  gender: "female",
  hair: "long white hair",
  outfit: "pink onesie with flower patterns",
  shoes: "flat silver shoes",
  height: "6 feet and 3 inches",
  heritage: "Babylon-Free, Rastafarian",
  category: "primary",
  isBabylonFree: true,
  povSpec: MARY_POV,
};

export { MARY_COLORS, MARY_DESCRIPTION, MARY_GENERAL_CONFIG, MaryPOV, MARY_POV };
