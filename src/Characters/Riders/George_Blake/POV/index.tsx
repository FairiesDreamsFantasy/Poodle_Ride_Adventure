/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from "react";
import { RiderPOVSpec } from "@/src/types";
import { GEORGE_COLORS } from "../Animations/Color_Palette";

export const GEORGE_POV: RiderPOVSpec = {
  cameraHeightOffset: 50, // Based on 4'4" height
  eyeLevelOffset: 2.8,
  fieldOfView: 95,
  handsSkinColor: GEORGE_COLORS.skin,
  handsShadowColor: GEORGE_COLORS.skinShadow,
  sleevesColor: GEORGE_COLORS.onesieBase,
  sleevesHighlightColor: GEORGE_COLORS.onesieHighlight,
  sleeveAccentColor: GEORGE_COLORS.hexagonFill,
  sleevePattern: "beehive_hexagons_yellow",
};

export const GeorgePOV: React.FC = () => {
  return (
    <div id="george-rider-pov-container" className="absolute inset-0 flex items-end justify-center pointer-events-none">
      <div id="pov-rider-hands" className="absolute bottom-8 flex gap-36">
        {[0, 1].map((idx) => (
          <div key={idx} className="flex flex-col items-center">
            <div
              className="w-14 h-8 rounded-t-lg border-2 border-black/30 flex items-center justify-center relative overflow-hidden"
              style={{ backgroundColor: GEORGE_COLORS.onesieBase }}
            >
              <div
                className="w-4 h-4 border border-black/80 rotate-45"
                style={{ backgroundColor: GEORGE_COLORS.hexagonFill }}
              />
            </div>
            <div
              className="w-11 h-11 rounded-full border-2 border-black shadow-sm"
              style={{ backgroundColor: GEORGE_COLORS.skin }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
