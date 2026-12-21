/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from "react";
import { RiderPOVSpec } from "@/src/types";
import { FEMMY_COLORS } from "../Animations/Color_Palette";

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

export default FemmyPOV;
