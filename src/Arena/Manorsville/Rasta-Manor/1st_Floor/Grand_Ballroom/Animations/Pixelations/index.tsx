/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * GrandBallroomPixelations — Scientific Pixelation & Retro Quantization Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPixelationEngine.
 */
import { createScientificManorPixelationModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPixelationEngine";
import { GrandBallroom3D } from "../3-D/index";

const baseModule = createScientificManorPixelationModule(GrandBallroom3D.spec, 4);

export const GrandBallroomPixelations = {
  ...baseModule,
};
