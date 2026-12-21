/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  TWO_D_RENDERER,
  drawClassicWhitePoodleRiderView,
} from '@/src/Characters/Poodles/Classic/White_Poodle/Animations/2-D';
import {
  THREE_D_RENDERER,
  drawClassicWhitePoodle3D,
} from '@/src/Characters/Poodles/Classic/White_Poodle/Animations/3-D';
import { GEOMETRY_LOGIC } from '@/src/Characters/Poodles/Classic/White_Poodle/Animations/Geometry';
import { MOVEMENT_LOGIC } from '@/src/Characters/Poodles/Classic/White_Poodle/Animations/Movement';

export const ClassicWhitePoodleAnimationsRegistry = {
  twoDName: TWO_D_RENDERER,
  threeDName: THREE_D_RENDERER,
  geometry: GEOMETRY_LOGIC,
  movement: MOVEMENT_LOGIC,
  render2D: drawClassicWhitePoodleRiderView,
  render3D: drawClassicWhitePoodle3D,
};
