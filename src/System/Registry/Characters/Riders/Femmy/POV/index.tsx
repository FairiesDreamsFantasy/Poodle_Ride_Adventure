/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { FEMMY_COLORS } from "@/src/Characters/Riders/Femmy/Animations/Color_Palette";

export const FEMMY_REGISTRY_POV = {
  view: "POV",
  characterId: "femmy",
  cameraHeightOffset: 47,
  eyeLevelOffset: 3.5,
  fieldOfView: 95,
  renderComponent: "FemmyPOV",
  handsSkinColor: FEMMY_COLORS.skin,
  sleevesColor: FEMMY_COLORS.outfitBase,
  sleevePattern: "black_stripes_rainbow_dots",
};
export default FEMMY_REGISTRY_POV;
