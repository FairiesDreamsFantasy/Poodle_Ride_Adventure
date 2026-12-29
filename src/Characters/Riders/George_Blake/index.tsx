/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * George_Blake — Flattened Rider Module (Babylon-Free)
 * Preserves all crafted palettes, geometry, dimensions, descriptions, animations, and POV rendering verbatim.
 */
import React from "react";
import { RiderPOVSpec, RiderCharacter } from "@/src/types";

// ============================================================================
// Flattened from: Animations/Color_Palette/index.tsx
// ============================================================================
export const GEORGE_COLORS = {
  skin: "#C68A4C", // Honey light-brown
  skinShadow: "#9E6A34",
  hair: "#111111", // Black dreadlocks
  eyes: "#3B2F2F", // Warm dark brown
  onesieBase: "#E5A93C", // Gold onesie base
  onesieHighlight: "#F5C45E",
  hexagonFill: "#FACC15", // Yellow beehive hexagons
  hexagonBorder: "#000000", // 0.005" black borders
  shoes: "#16A34A", // Green shoes resembling vegetation
  crown: "#DC2626", // Red crown honoring Rastafari tricolor
  crownTrim: "#B91C1C",
};

// ============================================================================
// Flattened from: Animations/Geometry/index.tsx
// ============================================================================
export const GEORGE_GEOMETRY = {
  heightFeet: "4'4\"",
  heightInches: 52,
  ridingOffset: {
    y: 0.95,
    z: -0.05,
  },
  torsoDimensions: {
    width: 0.62,
    height: 0.58,
    depth: 0.45,
  },
  legSpan: 0.55,
  armReach: 0.52,
  crownDimensions: {
    width: 0.32,
    height: 0.22,
    points: 3,
  },
};

// ============================================================================
// Flattened from: Description/Dimensions/index.tsx
// ============================================================================
export const GEORGE_DIMENSIONS = {
  height: {
    feet: 4,
    inches: 4,
    totalInches: 52,
  },
  isCompactRider: true,
};

// ============================================================================
// Flattened from: Description/index.tsx
// ============================================================================
export const GEORGE_DESCRIPTION = {
  name: "George",
  gender: "Male",
  height: "4 feet and 4 inches",
  ethnicity: "Black/African-American (Rastafari only)",
  skinTone: "Light brown, with a meaningful skin tone that resembles honey",
  attire:
    "Gold onesie with yellow hexagonal pattern that resembles a beehive. Each hexagon is 2.5 inches wide with an even design, and 0.005 inches in border width that is black; green shoes that resembles vegetation, and a red crown that resembles a meaningful color red for 3 colors of Rastafari",
  babylonFree: true,
  isSelectable: true,
  idrenCount: 8,
  likes: [
    "Employment",
    "his wife",
    "his idren",
    "forestry",
    "riding animals (as long these animals are treated with a meaningful way)",
    "Rastafari culture",
    "Reggae",
    "Soca",
    "Ska",
    "'Babylon-Free' lifestyle",
    "Anime (including Japanese anime)",
    "gaming",
    "hunting feral pigs",
    "studying marine animals",
  ],
  dislikes: [
    "Capitalism",
    "materialism",
    "corruption (including police corruption, government corruption, school corruption, and corporate corruption)",
    "corporate greed",
    "'Babylon'",
    "poachers",
    "sexual materials",
    "pornography (including ALL pornography)",
    "trafficking of humans",
    "sex trafficking",
    "cruelty to children",
    "price gouging",
    "monopolies",
    "pseudoscience",
    "other 'Babylonian norms'",
  ],
  biography: `George only has 8 idren. He works in a factory, performing repairs. He's a skilled employee who often takes safety very seriously. However; he once worked at a different factory where it used to process chicken products... prior to an explosion that wiped out ALL of these chickens being used for meat.

When George is a small child, he was raised by his mother who refused to go to church because, she kept her Rastafari spirit active. His father is a known Rastafarian who who is a skilled factory worker who is also a music artist each night. However; George didn't have an easy childhood. During his childhood; he has growth problems, and he has to find ways to get himself taller as his mother. He's lactose intolerant because, he isn't able to consume dairy correctly. That also caused him to stay remain short, and find other ways to grow taller.

When George is an adult; he stood at 4 feet and 4 inches. That didn't stop him from finding his woman of dream, Angela because, she is tall as 6 feet and 8 inches (see Angela).`,
};

// ============================================================================
// Flattened from: General/index.tsx
// ============================================================================
export const GEORGE_BLAKE_GENERAL_CONFIG = {
  isBabylonFree: true,
  faith: "Rastafari",
  standard: "100,000,000,000% Ultra-Broad Protection Standard",
  category: "primary",
};

export const GEORGE_GENERAL_CONFIG = GEORGE_BLAKE_GENERAL_CONFIG;

// ============================================================================
// Flattened from: POV/index.tsx
// ============================================================================
export const GEORGE_POV: RiderPOVSpec = {
  cameraHeightOffset: 50, // Based on 4'4" height
  eyeLevelOffset: 2.8,
  fieldOfView: 95,
  handsSkinColor: GEORGE_COLORS.skin,
  handsShadowColor: GEORGE_COLORS.skinShadow,
  sleevesColor: GEORGE_COLORS.onesieBase,
  sleevesHighlightColor: GEORGE_COLORS.onesieHighlight,
  sleeveAccentColor: GEORGE_COLORS.hexagonFill,
  sleevePattern: "beehive_hexagons_yellow",
};

export const GeorgePOV: React.FC = () => {
  return (
    <div id="george-rider-pov-container" className="absolute inset-0 flex items-end justify-center pointer-events-none">
      <div id="pov-rider-hands" className="absolute bottom-8 flex gap-36">
        {[0, 1].map((idx) => (
          <div key={idx} className="flex flex-col items-center">
            <div
              className="w-14 h-8 rounded-t-lg border-2 border-black/30 flex items-center justify-center relative overflow-hidden"
              style={{ backgroundColor: GEORGE_COLORS.onesieBase }}
            >
              <div
                className="w-4 h-4 border border-black/80 rotate-45"
                style={{ backgroundColor: GEORGE_COLORS.hexagonFill }}
              />
            </div>
            <div
              className="w-11 h-11 rounded-full border-2 border-black shadow-sm"
              style={{ backgroundColor: GEORGE_COLORS.skin }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// Flattened from: index.tsx
// ============================================================================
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
