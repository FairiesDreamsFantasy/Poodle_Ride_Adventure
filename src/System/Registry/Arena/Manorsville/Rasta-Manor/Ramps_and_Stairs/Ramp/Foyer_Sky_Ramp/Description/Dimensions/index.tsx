/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  RAMP_X_MAX,
  RAMP_Y_MIN,
  RAMP_Y_MAX,
} from '@/src/System/Registry/Arena/Manorsville/Rasta-Manor/1st_Floor/Floor_Foyer';

export const FoyerSkyRampDimensions = {
  width: RAMP_X_MAX,
  length: RAMP_Y_MAX - RAMP_Y_MIN,
  unit: 'feet',
};

export default FoyerSkyRampDimensions;
