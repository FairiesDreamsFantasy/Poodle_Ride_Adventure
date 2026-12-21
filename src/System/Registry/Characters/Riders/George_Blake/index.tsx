/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GEORGE_DESCRIPTION } from "@/src/Characters/Riders/George_Blake/Description";
export * from "./General";
export * from "./POV";

export const GeorgeBlakeRiderRegistry = {
  id: "george",
  name: "George Blake",
  gender: "Male",
  ethnicity: "Black/African-American (Rastafari only)",
  height: "4 feet and 4 inches",
  skinTone: "Light brown, with a meaningful skin tone that resembles honey",
  skinColor: "#C68A4C",
  attire: GEORGE_DESCRIPTION.attire,
  babylonFree: true,
  isSelectable: true,
  idrenCount: 8,
  affiliation: "His wife (Angela Blake)",
  likes: GEORGE_DESCRIPTION.likes,
  dislikes: GEORGE_DESCRIPTION.dislikes,
  biography: GEORGE_DESCRIPTION.biography,
  category: "primary",
};

export const GeorgeRiderRegistry = GeorgeBlakeRiderRegistry;
