/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from "react";
import { RiderPOVSpec } from "@/src/types";

export const EDWARD_COLORS = {
  skin: "#E6C199",
  skinShadow: "#C89E72",
  hair: "#B22222",
  onesie: "#16A34A",
  onesieHighlight: "#22C55E",
  stripeYellow: "#FACC15",
  shoes: "#FFFFFF",
};

export const EDWARD_POV: RiderPOVSpec = {
  cameraHeightOffset: 70, // Based on 6'1" height
  eyeLevelOffset: 3.5,
  fieldOfView: 90,
  handsSkinColor: EDWARD_COLORS.skin,
  handsShadowColor: EDWARD_COLORS.skinShadow,
  sleevesColor: EDWARD_COLORS.onesie,
  sleevesHighlightColor: EDWARD_COLORS.onesieHighlight,
  sleeveAccentColor: EDWARD_COLORS.stripeYellow,
  sleevePattern: "yellow_stripes",
};

export const EdwardPOV: React.FC = () => {
  return (
    <div id="edward-rider-pov-container" className="absolute inset-0 flex items-end justify-center pointer-events-none">
      <div id="pov-rider-hands" className="absolute bottom-10 flex gap-40">
        {[0, 1].map((idx) => (
          <div key={idx} className="flex flex-col items-center">
            <div
              className="w-14 h-8 rounded-t-lg border-2 border-black/30 flex items-center justify-center relative overflow-hidden"
              style={{ backgroundColor: EDWARD_COLORS.onesie }}
            >
              <div className="w-full h-1.5" style={{ backgroundColor: EDWARD_COLORS.stripeYellow }} />
            </div>
            <div
              className="w-12 h-12 rounded-full border-2 border-black shadow-sm"
              style={{ backgroundColor: EDWARD_COLORS.skin }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
