/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { RiderCharacter } from "@/src/types";
import { EDWARD_DESCRIPTION } from "./Description";
import { EDWARD_COLORS, EDWARD_POV, EdwardPOV } from "./POV";

export const EDWARD: RiderCharacter = {
  id: "edward",
  name: "Edward",
  skinColor: EDWARD_COLORS.skin,
  ethnicity: "Black (Rastafari)",
  gender: "male",
  hair: "red hair",
  outfit: "green onesie with yellow horizontal stripes and football helmet",
  shoes: "white boots",
  height: "6 feet and 1 inch",
  heritage: "Babylon-Free, Rastafarian",
  category: "primary",
  isBabylonFree: true,
  povSpec: EDWARD_POV,
};

export { EDWARD_DESCRIPTION, EDWARD_COLORS, EDWARD_POV, EdwardPOV };
