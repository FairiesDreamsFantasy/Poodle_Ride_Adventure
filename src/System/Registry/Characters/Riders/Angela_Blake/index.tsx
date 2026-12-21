/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ANGELA_DESCRIPTION } from "@/src/Characters/Riders/Angela_Blake/Description";
export * from "./General";
export * from "./POV";

export const AngelaBlakeRiderRegistry = {
  id: "angela",
  name: "Angela Blake",
  gender: "Female",
  ethnicity: "White (Rastafarian only)",
  height: "6 feet and 8 inches",
  skinTone: "Peach with a tan undertone",
  skinColor: "#F5C7A9",
  hairColor: "Red",
  attire: ANGELA_DESCRIPTION.attire,
  babylonFree: true,
  isSelectable: true,
  idrenCount: 8,
  affiliation: "Her husband (George Blake)",
  likes: ANGELA_DESCRIPTION.likes,
  dislikes: ANGELA_DESCRIPTION.dislikes,
  biography: ANGELA_DESCRIPTION.biography,
  attributes: ANGELA_DESCRIPTION.attributes,
  category: "primary",
};

export const AngelaRiderRegistry = AngelaBlakeRiderRegistry;
