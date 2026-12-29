/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Shannon_White — Flattened Rider Module (Babylon-Free)
 * Preserves all crafted palettes, geometry, dimensions, descriptions, animations, and POV rendering verbatim.
 */
import React from "react";
import { RiderPOVSpec, RiderCharacter } from "@/src/types";

// ============================================================================
// Flattened from: General/index.tsx
// ============================================================================
export const SHANNON_WHITE_GENERAL_CONFIG = {
  id: "shannon_white",
  name: "Shannon White",
  otherNames: "Lunar empress/queen",
  isBabylonFree: true,
  faith: "Rastafari",
  religion: "Rastafari (official)",
  gender: "female",
  height: "5 feet and 11.5 inches",
  heightInches: 71.5,
  skinColor: "#D2A679",
  hairColor: "Blond",
  eyeColor: "Green",
  ethnicity: "White (mother) or Black (father)",
  attire:
    "Large blue dress that resembles Cinderella's gown (with white apron, matching onesie beneath that is not visible), white boots, silver tiara with a circular charm that is 3 inches in diameter and the gem is white gold resembling the moon, diamond necklace with a circular silver charm",
  employment: "Grocery store cashier during the evenings",
  idrenCount: 8,
  affiliations: "Her husband (Sean White)",
  likes: [
    "Riding dogs",
    "Riding tigers at a circus",
    "Riding ostriches",
    "Riding goats",
    "Farming",
    "Her job",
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
    "Poachers poaching opossums for meat or people raising opossums for meat (or hunting opossums for meat)",
    "Cruelty to children",
    "Christianity",
    "Corruption",
    "Greed of any kind",
  ],
  favoriteAnimals: {
    mammal: "Opossum (officially)",
  },
  antiSexualizationProtection: {
    standard: "Babylon-Free (Shared with Mary and Angela)",
    directive:
      "Strict prevention of sexualization, no protruding breasts, no displaying of rear end, no sexualized attire, no cleavage, fully honorable digital art",
  },
  standard: "100,000,000,000% Ultra-Broad Protection Standard",
  category: "primary",
};

export const SHANNON_GENERAL_CONFIG = SHANNON_WHITE_GENERAL_CONFIG;

// ============================================================================
// Flattened from: POV/index.tsx
// ============================================================================
export const SHANNON_WHITE_COLORS = {
  skin: "#D2A679",
  skinShadow: "#A97D52",
  hair: "#FACC15",
  gownBlue: "#2563EB",
  gownHighlight: "#60A5FA",
  silverTrim: "#E2E8F0",
  boots: "#FFFFFF",
};

export const SHANNON_WHITE_POV: RiderPOVSpec = {
  cameraHeightOffset: 71.5,
  eyeLevelOffset: 3.8,
  fieldOfView: 95,
  handsSkinColor: SHANNON_WHITE_COLORS.skin,
  handsShadowColor: SHANNON_WHITE_COLORS.skinShadow,
  sleevesColor: SHANNON_WHITE_COLORS.gownBlue,
  sleevesHighlightColor: SHANNON_WHITE_COLORS.gownHighlight,
  sleeveAccentColor: SHANNON_WHITE_COLORS.silverTrim,
  sleevePattern: "silver_moon_trim",
};

export const ShannonWhitePOV: React.FC = () => {
  return (
    <div id="shannon-white-rider-pov-container" className="absolute inset-0 flex items-end justify-center pointer-events-none">
      <div id="pov-rider-hands" className="absolute bottom-10 flex gap-40">
        {[0, 1].map((idx) => (
          <div key={idx} className="flex flex-col items-center">
            <div
              className="w-14 h-8 rounded-t-lg border-2 border-slate-300 flex flex-col justify-end overflow-hidden"
              style={{ backgroundColor: SHANNON_WHITE_COLORS.gownBlue }}
            >
              <div className="w-full h-2" style={{ backgroundColor: SHANNON_WHITE_COLORS.silverTrim }} />
            </div>
            <div
              className="w-12 h-12 rounded-full border-2 border-black shadow-sm"
              style={{ backgroundColor: SHANNON_WHITE_COLORS.skin }}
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
export const SHANNON_WHITE: RiderCharacter = {
  id: "shannon_white",
  name: "Shannon White",
  skinColor: SHANNON_WHITE_COLORS.skin,
  ethnicity: "Biracial (White mother / Black father)",
  gender: "female",
  hair: "Blond",
  outfit:
    "Large Cinderella-style blue gown with white apron, matching onesie beneath (not visible), silver moon tiara with 3-inch white-gold gem, diamond necklace with circular silver charm",
  shoes: "White boots",
  height: "5 feet and 11.5 inches",
  heritage: "Babylon-Free, Rastafari",
  category: "primary",
  isBabylonFree: true,
  povSpec: SHANNON_WHITE_POV,
};

export const SHANNON = SHANNON_WHITE;
