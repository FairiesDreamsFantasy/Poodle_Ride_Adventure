/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  TWO_D_RENDERER,
  drawClassicWhitePoodleRiderView,
} from '@/src/Characters/Poodles/Classic/White_Poodle';
import {
  THREE_D_RENDERER,
  drawClassicWhitePoodle3D,
} from '@/src/Characters/Poodles/Classic/White_Poodle';
import { GEOMETRY_LOGIC } from '@/src/Characters/Poodles/Classic/White_Poodle';
import { MOVEMENT_LOGIC } from '@/src/Characters/Poodles/Classic/White_Poodle';

export const ClassicWhitePoodleAnimationsRegistry = {
  twoDName: TWO_D_RENDERER,
  threeDName: THREE_D_RENDERER,
  geometry: GEOMETRY_LOGIC,
  movement: MOVEMENT_LOGIC,
  render2D: drawClassicWhitePoodleRiderView,
  render3D: drawClassicWhitePoodle3D,
};
