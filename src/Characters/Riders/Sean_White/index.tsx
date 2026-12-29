/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Sean_White — Flattened Rider Module (Babylon-Free)
 * Preserves all crafted palettes, geometry, dimensions, descriptions, animations, and POV rendering verbatim.
 */
import React from "react";
import { RiderPOVSpec, RiderCharacter } from "@/src/types";

// ============================================================================
// Flattened from: General/index.tsx
// ============================================================================
export const SEAN_WHITE_GENERAL_CONFIG = {
  id: "sean_white",
  name: "Sean White",
  isBabylonFree: true,
  faith: "Rastafari",
  religion: "Rastafari (officially)",
  gender: "male",
  height: "3 feet and 3 inches",
  heightInches: 39,
  hairColor: "Brown",
  eyeColor: "Brown",
  ethnicity: "Black (Rastafari only)",
  attire: "White and indigo onesie (indigo horizontal stripes that are 1.1 centimeters thick), orange boots, white socks, and a yellow hat",
  employment: "Farmer",
  idrenCount: 8,
  affiliations: "His wife (Shannon White)",
  interests: "Tall women in movies (not for sexual attraction... due to his 'Babylon-Free' movement)",
  likes: [
    "Riding dogs",
    "Riding tigers at a circus",
    "Riding ostriches",
    "Riding goats",
    "Farming",
    "His job",
  ],
  dislikes: [
    "'Babylon'",
    "Human trafficking",
    "Sex trafficking",
    "Poaching",
    "Climate change deniers",
    "Bigotry",
    "Gun lobbyists",
    "Hate groups",
  ],
  favoriteAnimals: {
    mammal: "Opossum",
    bird: "Duck or Goose",
    insect: "Butterfly",
    reptile: "Gila Monster",
    fish: "Shark",
  },
  standard: "100,000,000,000% Ultra-Broad Protection Standard",
  category: "primary",
};

export const SEAN_GENERAL_CONFIG = SEAN_WHITE_GENERAL_CONFIG;

// ============================================================================
// Flattened from: POV/index.tsx
// ============================================================================
export const SEAN_WHITE_COLORS = {
  skin: "#4B2E1E",
  skinShadow: "#351F14",
  onesieWhite: "#FFFFFF",
  onesieHighlight: "#F8FAFC",
  stripeIndigo: "#4B0082",
  bootsOrange: "#EA580C",
  hatYellow: "#FACC15",
};

export const SEAN_WHITE_POV: RiderPOVSpec = {
  cameraHeightOffset: 39, // 3'3" compact height
  eyeLevelOffset: 2.5,
  fieldOfView: 95,
  handsSkinColor: SEAN_WHITE_COLORS.skin,
  handsShadowColor: SEAN_WHITE_COLORS.skinShadow,
  sleevesColor: SEAN_WHITE_COLORS.onesieWhite,
  sleevesHighlightColor: SEAN_WHITE_COLORS.onesieHighlight,
  sleeveAccentColor: SEAN_WHITE_COLORS.stripeIndigo,
  sleevePattern: "indigo_horizontal_stripes",
};

export const SeanWhitePOV: React.FC = () => {
  return (
    <div id="sean-white-rider-pov-container" className="absolute inset-0 flex items-end justify-center pointer-events-none">
      <div id="pov-rider-hands" className="absolute bottom-8 flex gap-36">
        {[0, 1].map((idx) => (
          <div key={idx} className="flex flex-col items-center">
            <div
              className="w-14 h-8 rounded-t-lg border-2 border-black/30 flex flex-col justify-evenly overflow-hidden"
              style={{ backgroundColor: SEAN_WHITE_COLORS.onesieWhite }}
            >
              <div className="w-full h-1.5" style={{ backgroundColor: SEAN_WHITE_COLORS.stripeIndigo }} />
              <div className="w-full h-1.5" style={{ backgroundColor: SEAN_WHITE_COLORS.stripeIndigo }} />
            </div>
            <div
              className="w-11 h-11 rounded-full border-2 border-black shadow-sm"
              style={{ backgroundColor: SEAN_WHITE_COLORS.skin }}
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
