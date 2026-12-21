/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { CellarRampRegistry } from './Cellar_Ramp';
import { SKY_RAMP_SPEC } from '@/src/System/Building_Blocks/Ramps/General';

export const RampsRegistry = {
  id: 'Rasta_Manor_Ramps',
  SkyRamp: SKY_RAMP_SPEC,
  CellarRamp: CellarRampRegistry,
};

const Ramp = () => { return null; };
export default Ramp;
