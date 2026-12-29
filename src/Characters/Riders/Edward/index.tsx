/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Edward — Flattened Rider Module (Babylon-Free)
 * Preserves all crafted palettes, geometry, dimensions, descriptions, animations, and POV rendering verbatim.
 */
import React from "react";
import { RiderPOVSpec, RiderCharacter } from "@/src/types";

// ============================================================================
// Flattened from: Description/Dimensions/index.tsx
// ============================================================================
export const EDWARD_DIMENSIONS = {
  height: {
    feet: 6,
    inches: 1,
    totalInches: 73,
  },
  shoulderWidth: 19,
  torsoLength: 30,
  legLength: 41,
};

// ============================================================================
// Flattened from: Description/index.tsx
// ============================================================================
export const EDWARD_DESCRIPTION = {
  name: "Edward",
  biography:
    "A 1000% Babylon-Free Rastafarian with a diverse spiritual background. Edward is a multi-talented individual who values hard work, creativity, and biological integrity. He firmly opposes the porn industry and all 'Babylonian norms'.",
  gender: "Male",
  height: "6 feet and 1 inch",
  ethnicity: "Black (Rastafari)",
  skinTone: "Light-skin with a light caramel undertone",
  hairColor: "Red",
  attire: "Green onesie with yellow horizontal stripes, white boots, teal socks, and a football helmet with a tiger emblem",
  interests: ["Football", "Gaming", "Artistry", "Making music", "Employment"],
  favoriteAnimals: [
    "Lions",
    "Tigers",
    "Rabbits",
    "Mice",
    "Rats",
    "Llamas",
    "Camels",
    "Chickens",
    "Ducks",
    "Geese",
    "Swans",
    "Hyenas",
  ],
  babylonFree: true,
  opposesPornIndustry: true,
  avoidsBabylonianNorms: true,
  family: {
    parents: "Alive (Mother: White, Father: Black)",
    siblings: 4,
    status: "Employed/In School",
  },
  religion: {
    rastafari: "60%",
    buddhist: "10%",
    shintoist: "10%",
    hindu: "20%",
  },
};

// ============================================================================
// Flattened from: POV/index.tsx
// ============================================================================
export const EDWARD_COLORS = {
  skin: "#E6C199",
  skinShadow: "#C89E72",
  hair: "#B22222",
  onesie: "#16A34A",
  onesieHighlight: "#22C55E",
  stripeYellow: "#FACC15",
  shoes: "#FFFFFF",
};

export const EDWARD_POV: RiderPOVSpec = {
  cameraHeightOffset: 70, // Based on 6'1" height
  eyeLevelOffset: 3.5,
  fieldOfView: 90,
  handsSkinColor: EDWARD_COLORS.skin,
  handsShadowColor: EDWARD_COLORS.skinShadow,
  sleevesColor: EDWARD_COLORS.onesie,
  sleevesHighlightColor: EDWARD_COLORS.onesieHighlight,
  sleeveAccentColor: EDWARD_COLORS.stripeYellow,
  sleevePattern: "yellow_stripes",
};

export const EdwardPOV: React.FC = () => {
  return (
    <div id="edward-rider-pov-container" className="absolute inset-0 flex items-end justify-center pointer-events-none">
      <div id="pov-rider-hands" className="absolute bottom-10 flex gap-40">
        {[0, 1].map((idx) => (
          <div key={idx} className="flex flex-col items-center">
            <div
              className="w-14 h-8 rounded-t-lg border-2 border-black/30 flex items-center justify-center relative overflow-hidden"
              style={{ backgroundColor: EDWARD_COLORS.onesie }}
            >
              <div className="w-full h-1.5" style={{ backgroundColor: EDWARD_COLORS.stripeYellow }} />
            </div>
            <div
              className="w-12 h-12 rounded-full border-2 border-black shadow-sm"
              style={{ backgroundColor: EDWARD_COLORS.skin }}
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
