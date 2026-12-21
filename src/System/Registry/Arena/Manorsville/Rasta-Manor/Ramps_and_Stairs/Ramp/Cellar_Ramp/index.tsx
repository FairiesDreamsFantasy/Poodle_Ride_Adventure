/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { CellarRampDescription } from './Description';
import { CellarRampDimensions } from './Description/Dimensions';

export const CellarRampRegistry = {
  id: 'Cellar_Ramp',
  name: 'Rasta-Manor Cellar Ramp',
  description: CellarRampDescription,
  dimensions: CellarRampDimensions,
};

const CellarRamp = () => { return null; };
export default CellarRamp;
