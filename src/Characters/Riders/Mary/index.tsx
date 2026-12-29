/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Mary — Flattened Rider Module (Babylon-Free)
 * Preserves all crafted palettes, geometry, dimensions, descriptions, animations, and POV rendering verbatim.
 */
import React from "react";
import { RiderPOVSpec, RiderCharacter } from "@/src/types";

// ============================================================================
// Flattened from: Animations/Color_Palette/index.tsx
// ============================================================================
export const MARY_COLORS = {
  skin: "#F5F5F5", // Alabaster/White
  skinShadow: "#DCDCDC",
  hair: "#FFFFFF", // Long white hair
  eyes: "#00BFFF", // Bright blue
  outfit: "#FFC0CB", // Pink onesie
  outfitHighlight: "#FFD6DE",
  flowerPattern: "#FFD700", // Yellow flower accents
  shoes: "#C0C0C0", // Flat silver shoes
};

// ============================================================================
// Flattened from: Animations/Geometry/index.tsx
// ============================================================================
/**
 * Mary's riding geometry offsets.
 * Calculated for her 6'3" stature to preserve upright elegance.
 */
export const MARY_GEOMETRY = {
  ridingOffset: {
    y: 1.25,
    z: -0.15,
  },
  legSpan: 0.85,
  armReach: 0.7,
};

// ============================================================================
// Flattened from: Description/Dimensions/index.tsx
// ============================================================================
export const MARY_DIMENSIONS = {
  height: {
    feet: 6,
    inches: 3,
    totalInches: 75,
  },
  shoulderWidth: 18,
  torsoLength: 32,
  legLength: 43,
};

// ============================================================================
// Flattened from: Description/index.tsx
// ============================================================================
export const MARY_DESCRIPTION = {
  name: "Mary",
  biography:
    "A Babylon-Free Rastafarian with a 1000% commitment to purity and natural living. Mary brings a serene and focused energy to the Poodle Ride Adventure, opposing all 'Babylonian norms' with her steadfast faith and lifestyle.",
  traits: ["Babylon-Free", "Rastafarian", "Disciplined", "Serene"],
  interests: ["Nature", "Meditation", "Community Service", "Botanical Studies"],
};

// ============================================================================
// Flattened from: General/index.tsx
// ============================================================================
/**
 * Mary General Configuration
 */
export const MARY_GENERAL_CONFIG = {
  isBabylonFree: true,
  standard: "1000% Ultra-Broad Protection",
  purityGrade: "Scientific",
};

// ============================================================================
// Flattened from: POV/index.tsx
// ============================================================================
export const MARY_POV: RiderPOVSpec = {
  cameraHeightOffset: 72, // Based on 6'3" height
  eyeLevelOffset: 4,
  fieldOfView: 95,
  handsSkinColor: MARY_COLORS.skin,
  handsShadowColor: MARY_COLORS.skinShadow,
  sleevesColor: MARY_COLORS.outfit,
  sleevesHighlightColor: MARY_COLORS.outfitHighlight,
  sleeveAccentColor: MARY_COLORS.flowerPattern,
  sleevePattern: "flower_accents",
};

/**
 * First-person riding perspective overlay for Mary.
 * Depicts Mary's hands with pink onesie cuffs and yellow flower accents gripping the reins.
 */
export const MaryPOV: React.FC = () => {
  return (
    <div id="mary-rider-pov-container" className="absolute inset-0 flex items-end justify-center pointer-events-none">
      <div id="pov-rider-hands" className="absolute bottom-10 flex gap-40">
        <div className="flex flex-col items-center">
          <div
            className="w-14 h-8 rounded-t-lg border-2 border-black/20 flex items-center justify-center"
            style={{ backgroundColor: MARY_COLORS.outfit }}
          >
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: MARY_COLORS.flowerPattern }} />
          </div>
          <div
            className="w-12 h-12 rounded-full border-2 border-black shadow-sm"
            style={{ backgroundColor: MARY_COLORS.skin }}
          />
        </div>
        <div className="flex flex-col items-center">
          <div
            className="w-14 h-8 rounded-t-lg border-2 border-black/20 flex items-center justify-center"
            style={{ backgroundColor: MARY_COLORS.outfit }}
          >
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: MARY_COLORS.flowerPattern }} />
          </div>
          <div
            className="w-12 h-12 rounded-full border-2 border-black shadow-sm"
            style={{ backgroundColor: MARY_COLORS.skin }}
          />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// Flattened from: index.tsx
// ============================================================================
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
