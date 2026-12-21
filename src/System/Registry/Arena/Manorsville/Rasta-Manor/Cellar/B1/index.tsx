/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { CELLAR_DESCRIPTIONS } from '@/src/System/AI/In-Game/Category/Accessibility/Narration/Rooms';

/**
 * Cellar B1 Level Registry
 */
export const CellarB1Registry = {
  id: 'Cellar_B1',
  name: 'Cellar (B1)',
  descriptions: {
    main: CELLAR_DESCRIPTIONS.CELLAR,
    ramp: CELLAR_DESCRIPTIONS.RAMP,
  },
  dimensions: {
    width: 2000,
    height: 2000,
  },
  tarcistExit: {
    xMin: 0.5,
    xMax: 20,
    yMin: 1930,
    yMax: 1980,
    depthFeet: 50,
    landingYMax: 2000,
  },
};

export default CellarB1Registry;
