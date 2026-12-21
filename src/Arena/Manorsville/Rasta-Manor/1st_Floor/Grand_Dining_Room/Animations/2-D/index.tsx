/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * GrandDiningRoom2D — Scientific 2-D Architectural Blueprint Module
 * Fortified via Category/Arena/Architecture_3D/Architectural2DEngine.
 */
import { createScientificManor2DModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/Architectural2DEngine";
import { GrandDiningRoom3D } from "../3-D/index";

const baseModule = createScientificManor2DModule(GrandDiningRoom3D.spec);

export const GrandDiningRoom2D = {
  ...baseModule,
};
