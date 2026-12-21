/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from "react";
import { RiderPOVSpec } from "@/src/types";
import { ANGELA_COLORS } from "../Animations/Color_Palette";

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
