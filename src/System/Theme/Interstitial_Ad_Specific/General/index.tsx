/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';
import { PixelatedGardenCanvas } from '../Pixelated_Garden';
import { PoodlesAndTeaPartyCanvas } from '../Poodles_and_Tea_Party';
import {
  AIGeneratedDynamicCanvas,
  DynamicAIGeneratedAdTheme,
} from '../AI_Generated_Dynamic';

/**
 * System/Theme/Interstitial_Ad_Specific/General/index.tsx
 * Theme switcher for interstitial ad background decorations.
 */

export interface InterstitialThemeProps {
  theme?: 'Level0' | 'Level1' | 'AIGeneratedDynamic' | 'Default';
  dynamicArenaTheme?: DynamicAIGeneratedAdTheme;
}

export const InterstitialAdThemeDecoration: React.FC<InterstitialThemeProps> = ({
  theme = 'Default',
  dynamicArenaTheme,
}) => {
  if (theme === 'Level0') {
    return <PixelatedGardenCanvas />;
  }
  if (theme === 'Level1') {
    return <PoodlesAndTeaPartyCanvas />;
  }
  if (theme === 'AIGeneratedDynamic') {
    return <AIGeneratedDynamicCanvas dynamicTheme={dynamicArenaTheme} />;
  }
  return null;
};
