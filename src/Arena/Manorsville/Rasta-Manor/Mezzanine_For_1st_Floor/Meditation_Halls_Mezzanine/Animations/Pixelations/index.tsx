/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * MeditationHallsMezzaninePixelations — Scientific Pixelation & Retro Quantization Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPixelationEngine.
 */
import { createScientificManorPixelationModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPixelationEngine";
import { MeditationHallsMezzanine3D } from "../3-D/index";

const baseModule = createScientificManorPixelationModule(MeditationHallsMezzanine3D.spec, 4);

export const MeditationHallsMezzaninePixelations = {
  ...baseModule,
};
