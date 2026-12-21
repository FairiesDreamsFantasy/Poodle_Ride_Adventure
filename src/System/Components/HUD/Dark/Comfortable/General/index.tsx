/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { GameState } from '../../../../../Engine/Core/Types';
import { ClassicCraftedHUD } from '../../../../../UI/Play_Area/Main/HUD/Classic_Crafted_HUD';

export interface HUDDarkComfortableGeneralProps {
  gameState: GameState;
  className?: string;
}

export const HUDDarkComfortableGeneral: React.FC<HUDDarkComfortableGeneralProps> = ({ gameState, className }) => {
  return (
    <div id="system-components-hud-dark-comfortable-general" className={className || "w-full"}>
      <ClassicCraftedHUD gameState={gameState} />
    </div>
  );
};

export default HUDDarkComfortableGeneral;
