/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * TwoDAnimations — Scientific 2-D Architectural Blueprint Module
 * Fortified via Category/Arena/Architecture_3D/Architectural2DEngine.
 */
import { createScientificManor2DModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/Architectural2DEngine";
import { ThreeDAnimations } from "../3-D/index";

const baseModule = createScientificManor2DModule(ThreeDAnimations.spec);

export const TwoDAnimations = {
  ...baseModule,
};
