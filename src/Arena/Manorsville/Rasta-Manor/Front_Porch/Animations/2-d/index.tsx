/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Porch2D — Scientific 2-D Architectural Blueprint Module
 * Fortified via Category/Arena/Architecture_3D/Architectural2DEngine.
 */
import { createScientificManor2DModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/Architectural2DEngine";
import { Porch3D } from "../3d/index";

const baseModule = createScientificManor2DModule(Porch3D.spec);

export const Porch2D = {
  ...baseModule,
};
