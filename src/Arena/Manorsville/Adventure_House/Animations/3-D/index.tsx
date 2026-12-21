/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Adventure House 3-D Architectural Module
 */
import { createScientificManor3DModule } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';
import { ADVENTURE_HOUSE_3D_SPECS } from '../../AdventureHouseRenderer';

export const ThreeDAnimations = createScientificManor3DModule(
  ADVENTURE_HOUSE_3D_SPECS.AdventureHouseFoyer
);
