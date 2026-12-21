/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * GrandBallroomsMezzanine2D — Scientific 2-D Architectural Blueprint Module
 * Fortified via Category/Arena/Architecture_3D/Architectural2DEngine.
 */
import { createScientificManor2DModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/Architectural2DEngine";
import { GrandBallroomsMezzanine3D } from "../3-D/index";

const baseModule = createScientificManor2DModule(GrandBallroomsMezzanine3D.spec);

export const GrandBallroomsMezzanine2D = {
  ...baseModule,
};
