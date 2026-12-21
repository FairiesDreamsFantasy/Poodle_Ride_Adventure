/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from "react";
import { RiderPOVSpec } from "@/src/types";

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
