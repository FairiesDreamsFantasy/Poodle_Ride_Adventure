/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import React from 'react';

export interface GrayscaleConfig {
  useLuma: boolean;
}

export const DEFAULT_GRAYSCALE_CONFIG: GrayscaleConfig = {
  useLuma: true
};
