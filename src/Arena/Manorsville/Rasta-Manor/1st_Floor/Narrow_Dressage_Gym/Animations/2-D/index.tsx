/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * NarrowDressageGym2D — Scientific 2-D Architectural Blueprint Module
 * Fortified via Category/Arena/Architecture_3D/Architectural2DEngine.
 */
import { createScientificManor2DModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/Architectural2DEngine";
import { NarrowDressageGym3D } from "../3-D/index";

const baseModule = createScientificManor2DModule(NarrowDressageGym3D.spec);

export const NarrowDressageGym2D = {
  ...baseModule,
};
