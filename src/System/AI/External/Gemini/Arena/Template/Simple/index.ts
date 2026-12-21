/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from './Pixelated';
export * from './2-D';
export * from './Simulated_3-D';
export * from './3-D';
export * from './Rainbow';
export * from './Hybrid';
export * from './Sky';
export * from './Flooring';

import { ArenaTemplateArchetype } from '../Types';
import { SIMPLE_PIXELATED_TEMPLATES } from './Pixelated';
import { SIMPLE_2D_TEMPLATES } from './2-D';
import { SIMPLE_SIMULATED_3D_TEMPLATES } from './Simulated_3-D';
import { SIMPLE_3D_TEMPLATES } from './3-D';
import { SIMPLE_RAINBOW_TEMPLATES } from './Rainbow';
import { SIMPLE_HYBRID_TEMPLATES } from './Hybrid';
import { SIMPLE_SKY_TEMPLATES } from './Sky';
import { SIMPLE_FLOORING_TEMPLATES } from './Flooring';

export const SIMPLE_TEMPLATES: ArenaTemplateArchetype[] = [
  ...SIMPLE_PIXELATED_TEMPLATES,
  ...SIMPLE_2D_TEMPLATES,
  ...SIMPLE_SIMULATED_3D_TEMPLATES,
  ...SIMPLE_3D_TEMPLATES,
  ...SIMPLE_RAINBOW_TEMPLATES,
  ...SIMPLE_HYBRID_TEMPLATES,
  ...SIMPLE_SKY_TEMPLATES,
  ...SIMPLE_FLOORING_TEMPLATES,
];
