/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * SKY_FOYER_PIXELATION — Scientific Pixelation & Retro Quantization Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPixelationEngine.
 */
import { createScientificManorPixelationModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPixelationEngine";
import { SkyFoyer3D } from "../3-D/index";

const baseModule = createScientificManorPixelationModule(SkyFoyer3D.spec, 4);

export const SKY_FOYER_PIXELATION = {
  ...baseModule,
};
