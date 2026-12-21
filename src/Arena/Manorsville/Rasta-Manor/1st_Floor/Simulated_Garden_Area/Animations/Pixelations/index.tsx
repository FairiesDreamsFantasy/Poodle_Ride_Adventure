/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * SIMULATED_GARDEN_AREA_PIXELATION — Scientific Pixelation & Retro Quantization Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPixelationEngine.
 */
import { createScientificManorPixelationModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPixelationEngine";
import { SimulatedGardenArea3D } from "../3-D/index";

const baseModule = createScientificManorPixelationModule(SimulatedGardenArea3D.spec, 10);

export const SIMULATED_GARDEN_AREA_PIXELATION = {
  ...baseModule,
  gridSize: 10,
  dithering: true,
};
