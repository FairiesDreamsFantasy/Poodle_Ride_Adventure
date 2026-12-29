/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Femmy — Flattened Rider Module (Babylon-Free)
 * Preserves all crafted palettes, geometry, dimensions, descriptions, animations, and POV rendering verbatim.
 */
import React from "react";
import { RiderPOVSpec, RiderCharacter } from "@/src/types";

// ============================================================================
// Flattened from: Animations/Color_Palette/index.tsx
// ============================================================================
export const FEMMY_COLORS = {
  skin: "#5C3826", // Dark-Brown
  skinShadow: "#3F2417",
  hair: "#B22222", // Red hair
  eyes: "#2E8B57", // Green eyes
  outfitBase: "#F5F5DC", // Beige onesie
  outfitHighlight: "#FFFDF5",
  stripeColor: "#000000", // Black horizontal stripes (0.8cm border)
  rainbowAccents: ["#FF0000", "#FF7F00", "#FFFF00", "#00FF00", "#0000FF", "#4B0082", "#9400D3"],
  shoes: "#FFD700", // Flat yellow shoes
};


// ============================================================================
// Flattened from: Animations/Geometry/index.tsx
// ============================================================================
export const FEMMY_GEOMETRY = {
  heightInches: 47,
  shoulderWidthInches: 14.5,
  seatOffsetZ: -2.2,
  gripDistanceInches: 18.0,
};


// ============================================================================
// Flattened from: Description/index.tsx
// ============================================================================
export const FEMMY_DESCRIPTION = `Femmy is a short woman who only has 1 child who outgrew her size since years ago. Unfortunately, she isn't able to have more idren because, her nurse discovered something is not right, and that requires her to have an operation to fix this problem.

Femmy is a skilled circus actress who performed at a "Babylon-Free" amusement park. She played as a small clown to raise money to increase awareness of preventing violence in families, and help reduce human trafficking.

Due to her strict Rastafari beliefs... she opposed "Babylonian" norms, and she has once caused a "Babylonian" company to go bankrupt, after she brought ALL of the corruption to light.

Today, she still performs via circus, and she still works at a new factory where new computers for poacher hunters are provisioned.`;

export const description = FEMMY_DESCRIPTION;

// ============================================================================
// Flattened from: General/index.tsx
// ============================================================================
export const FEMMY_GENERAL = {
  id: "femmy",
  name: "Femmy",
  gender: "female",
  ethnicity: "Black",
  height: "3 feet and 11 inches",
  heritage: "Babylon-Free, Rastafari",
  skinColor: "Dark-Brown",
  hairColor: "Red",
  eyeColor: "Green",
  outfit: "Beige onesie with black horizontal stripes (0.8cm thick borders) and 2-inch rainbow circles",
  shoes: "Flat yellow shoes",
  category: "primary",
  babylonFree: true,
};


// ============================================================================
// Flattened from: POV/index.tsx
// ============================================================================
export const FEMMY_POV: RiderPOVSpec = {
  cameraHeightOffset: 47, // Based on 3'11" height
  eyeLevelOffset: 3.5,
  fieldOfView: 95,
  handsSkinColor: FEMMY_COLORS.skin,
  handsShadowColor: FEMMY_COLORS.skinShadow,
  sleevesColor: FEMMY_COLORS.outfitBase,
  sleevesHighlightColor: FEMMY_COLORS.outfitHighlight,
  sleeveAccentColor: FEMMY_COLORS.stripeColor,
  sleevePattern: "black_stripes_rainbow_dots",
};

export const FemmyPOV: React.FC = () => {
  return (
    <div id="femmy-rider-pov-container" className="absolute inset-0 flex items-end justify-center pointer-events-none">
      <div id="pov-rider-hands" className="absolute bottom-10 flex gap-40">
        {[0, 1].map((idx) => (
          <div key={idx} className="flex flex-col items-center">
            <div
              className="w-14 h-8 rounded-t-lg border-2 border-black/30 flex items-center justify-center relative overflow-hidden"
              style={{ backgroundColor: FEMMY_COLORS.outfitBase }}
            >
              <div className="w-full h-1 bg-black absolute top-2" />
              <div
                className="w-2.5 h-2.5 rounded-full z-10"
                style={{ backgroundColor: idx === 0 ? "#ef4444" : "#10b981" }}
              />
            </div>
            <div
              className="w-12 h-12 rounded-full border-2 border-black shadow-sm"
              style={{ backgroundColor: FEMMY_COLORS.skin }}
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
export const FEMMY: RiderCharacter = {
  id: "femmy",
  name: "Femmy",
  skinColor: FEMMY_COLORS.skin,
  ethnicity: "Black",
  gender: "female",
  hair: "red hair",
  outfit: "beige onesie with black horizontal stripes and rainbow circles",
  shoes: "flat yellow shoes",
  height: "3 feet and 11 inches",
  heritage: "Babylon-Free, Rastafari",
  category: "primary",
  isBabylonFree: true,
  isCompactRider: true,
  povSpec: FEMMY_POV,
};

export default FEMMY;
