/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from "react";
import { RiderPOVSpec } from "@/src/types";
import { MARY_COLORS } from "../Animations/Color_Palette";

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
