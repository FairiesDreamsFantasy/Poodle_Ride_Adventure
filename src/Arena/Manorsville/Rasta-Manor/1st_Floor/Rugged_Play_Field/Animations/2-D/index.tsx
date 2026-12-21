/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * RuggedPlayField2D — Scientific 2-D Architectural Blueprint Module
 * Fortified via Category/Arena/Architecture_3D/Architectural2DEngine.
 */
import { createScientificManor2DModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/Architectural2DEngine";
import { RuggedPlayField3D } from "../3-D/index";

const baseModule = createScientificManor2DModule(RuggedPlayField3D.spec);

export const RuggedPlayField2D = {
  ...baseModule,
  type: "Canvas/2D" as const,
};
