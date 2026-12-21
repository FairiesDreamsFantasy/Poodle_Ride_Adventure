/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';

export interface ClassicHUDConfig {
  theme: 'classic' | 'modern';
  showDetails: boolean;
}

export const DEFAULT_CLASSIC_HUD_CONFIG: ClassicHUDConfig = {
  theme: 'classic',
  showDetails: true
};
