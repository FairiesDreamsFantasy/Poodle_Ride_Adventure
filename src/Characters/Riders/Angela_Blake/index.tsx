/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Angela_Blake — Flattened Rider Module (Babylon-Free)
 * Preserves all crafted palettes, geometry, dimensions, descriptions, animations, and POV rendering verbatim.
 */
import React from "react";
import { RiderPOVSpec, RiderCharacter } from "@/src/types";

// ============================================================================
// Flattened from: Animations/Color_Palette/index.tsx
// ============================================================================
export const ANGELA_COLORS = {
  skin: "#F5C7A9", // Peach with a tan undertone
  skinShadow: "#D19F82",
  hair: "#B91C1C", // Red hair
  eyes: "#2563EB", // Clear blue eyes
  dress: "#F8FAFC", // Large white dress resembling Cinderella's gown
  dressShadow: "#E2E8F0", // Gentle silver shadow fold
  apron: "#F472B6", // Modest pink apron
  onesieBase: "#FFFFFF", // White onesie (not visible base)
  shoes: "#FFFFFF", // Flat white shoes (boots)
  tiara: "#FBBF24", // Gold tiara
  gem: "#EF4444", // Diamond-shaped shiny red gemstone
  gemHighlight: "#FCA5A5",
};

// ============================================================================
// Flattened from: Animations/Geometry/index.tsx
// ============================================================================
export const ANGELA_GEOMETRY = {
  heightFeet: "6'8\"",
  heightInches: 80,
  ridingOffset: {
    y: 1.35,
    z: -0.12,
  },
  skirtDimensions: {
    baseRadius: 1.25,
    topRadius: 0.45,
    height: 1.15,
  },
  torsoDimensions: {
    width: 0.72,
    height: 0.88,
    depth: 0.48,
  },
  tiaraDimensions: {
    baseWidth: 0.42,
    peakHeight: 0.32,
    gemSize: 0.16,
  },
  legSpan: 0.95,
  armReach: 0.82,
};

// ============================================================================
// Flattened from: Description/Dimensions/index.tsx
// ============================================================================
export const ANGELA_DIMENSIONS = {
  height: {
    feet: 6,
    inches: 8,
    totalInches: 80,
  },
};

// ============================================================================
// Flattened from: Description/index.tsx
// ============================================================================
export const ANGELA_DESCRIPTION = {
  name: "Angela",
  gender: "Female",
  height: "6 feet and 8 inches",
  ethnicity: "White (Rastafarian only)",
  skinTone: "Peach with a tan undertone",
  attire:
    "Large white dress resembling Cinderella's gown, pink apron, white onesie (not visible), white shoes that are flat (boots), gold tiara with a diamond-shaped gem that is red and shiny",
  babylonFree: true,
  isSelectable: true,
  idrenCount: 8,
  likes: [
    "Employment",
    "her husband (George)",
    "her idren",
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
    "Opossums",
    "rabbits (as companions/partners... not used for meat)",
    "gardening",
    "poacher hunters",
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
    "Terrorism (including Islamic terrorism, Christian Terrorism)",
    "porn industry",
    "bigotry",
  ],
  biography: `Like George; she only has 8 idren. She is a known computer technician who opposes the porn industry, and she has been advocating for a "porn-free" internet, and advocating for a law that require websites that are sexual in nature to have a required portal to keep children away from this website. She has helped everyday heroes who help prevent gross exploitation of children. She has also helped cracked down on illegal porn sites, and she also help take down the mysterious platform that is responsible for exploiting children.

Angela is also a skilled artist because, she once helped an underground subway recover from the dwindling customer numbers as a new Rastafarian CEO takes over the system. When Angela was a child, she was officially raised as a Rastafarian as her mother has moved to Jamaica, and helped resolve ALL of the crime, and other corruption. However; her father has a hard life when a corrupted subway train driver/engineer has been drinking, causing a devastating crash, similar to a real world Union Square Disaster in NYC! Her father was bound in a wheelchair, and he sued the underground subway system for capitalism and other business practices that are "Babylonian". He won the court battle with a permanent injunction, causing the subway system to experience a downfall of their services. A new Rastafarian CEO took over as a way to make the underground subway even better, and Angela installed artwork to honor the victims of the disaster and became an advocate for transit safety.`,
  attributes:
    "'Babylon-Free' (no protruding breasts, no displaying of rear end, no sexualized attire, no displaying of cleavage, no hint of displaying breasts because, this woman opposes 'Babylonian norms')",
};

// ============================================================================
// Flattened from: General/index.tsx
// ============================================================================
export const ANGELA_BLAKE_GENERAL_CONFIG = {
  isBabylonFree: true,
  faith: "Rastafarian",
  standard: "100,000,000,000% Ultra-Broad Protection Standard",
  category: "primary",
};

export const ANGELA_GENERAL_CONFIG = ANGELA_BLAKE_GENERAL_CONFIG;

// ============================================================================
// Flattened from: POV/index.tsx
// ============================================================================
export const ANGELA_POV: RiderPOVSpec = {
  cameraHeightOffset: 78, // Based on 6'8" height
  eyeLevelOffset: 4.2,
  fieldOfView: 95,
  handsSkinColor: ANGELA_COLORS.skin,
  handsShadowColor: ANGELA_COLORS.skinShadow,
  sleevesColor: ANGELA_COLORS.dress,
  sleevesHighlightColor: "#FFFFFF",
  sleeveAccentColor: ANGELA_COLORS.apron,
  sleevePattern: "pink_apron_trim",
};

export const AngelaPOV: React.FC = () => {
  return (
    <div id="angela-rider-pov-container" className="absolute inset-0 flex items-end justify-center pointer-events-none">
      <div id="pov-rider-hands" className="absolute bottom-11 flex gap-40">
        {[0, 1].map((idx) => (
          <div key={idx} className="flex flex-col items-center">
            <div
              className="w-15 h-9 rounded-t-xl border-2 border-slate-300 flex flex-col justify-end overflow-hidden shadow-sm"
              style={{ backgroundColor: ANGELA_COLORS.dress }}
            >
              <div className="w-full h-2" style={{ backgroundColor: ANGELA_COLORS.apron }} />
            </div>
            <div
              className="w-12 h-12 rounded-full border-2 border-black/80 shadow-sm"
              style={{ backgroundColor: ANGELA_COLORS.skin }}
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
export const ANGELA_BLAKE: RiderCharacter = {
  id: "angela",
  name: "Angela Blake",
  skinColor: ANGELA_COLORS.skin,
  ethnicity: "White (Rastafarian only)",
  gender: "female",
  hair: "long red hair",
  outfit:
    "large white dress resembling Cinderella's gown, pink apron, white onesie (not visible), gold tiara with diamond-shaped red gem",
  shoes: "flat white boots",
  height: "6 feet and 8 inches",
  heritage: "Babylon-Free, Rastafarian",
  category: "primary",
  isBabylonFree: true,
  povSpec: ANGELA_POV,
};

export const ANGELA = ANGELA_BLAKE;
