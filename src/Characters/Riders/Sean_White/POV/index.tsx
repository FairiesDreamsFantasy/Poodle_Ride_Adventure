/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from "react";
import { RiderPOVSpec } from "@/src/types";

export const SEAN_WHITE_COLORS = {
  skin: "#4B2E1E",
  skinShadow: "#351F14",
  onesieWhite: "#FFFFFF",
  onesieHighlight: "#F8FAFC",
  stripeIndigo: "#4B0082",
  bootsOrange: "#EA580C",
  hatYellow: "#FACC15",
};

export const SEAN_WHITE_POV: RiderPOVSpec = {
  cameraHeightOffset: 39, // 3'3" compact height
  eyeLevelOffset: 2.5,
  fieldOfView: 95,
  handsSkinColor: SEAN_WHITE_COLORS.skin,
  handsShadowColor: SEAN_WHITE_COLORS.skinShadow,
  sleevesColor: SEAN_WHITE_COLORS.onesieWhite,
  sleevesHighlightColor: SEAN_WHITE_COLORS.onesieHighlight,
  sleeveAccentColor: SEAN_WHITE_COLORS.stripeIndigo,
  sleevePattern: "indigo_horizontal_stripes",
};

export const SeanWhitePOV: React.FC = () => {
  return (
    <div id="sean-white-rider-pov-container" className="absolute inset-0 flex items-end justify-center pointer-events-none">
      <div id="pov-rider-hands" className="absolute bottom-8 flex gap-36">
        {[0, 1].map((idx) => (
          <div key={idx} className="flex flex-col items-center">
            <div
              className="w-14 h-8 rounded-t-lg border-2 border-black/30 flex flex-col justify-evenly overflow-hidden"
              style={{ backgroundColor: SEAN_WHITE_COLORS.onesieWhite }}
            >
              <div className="w-full h-1.5" style={{ backgroundColor: SEAN_WHITE_COLORS.stripeIndigo }} />
              <div className="w-full h-1.5" style={{ backgroundColor: SEAN_WHITE_COLORS.stripeIndigo }} />
            </div>
            <div
              className="w-11 h-11 rounded-full border-2 border-black shadow-sm"
              style={{ backgroundColor: SEAN_WHITE_COLORS.skin }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
