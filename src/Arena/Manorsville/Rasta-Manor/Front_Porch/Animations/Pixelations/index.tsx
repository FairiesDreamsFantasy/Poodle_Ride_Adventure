/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * PorchPixelations — Scientific Pixelation & Retro Quantization Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPixelationEngine.
 */
import { createScientificManorPixelationModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPixelationEngine";
import { Porch3D } from "../3d/index";

const baseModule = createScientificManorPixelationModule(Porch3D.spec, 4);

export const PorchPixelations = {
  ...baseModule,
};
