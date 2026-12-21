/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * MeditationHallsLibraryPixelations — Scientific Pixelation & Retro Quantization Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPixelationEngine.
 */
import { createScientificManorPixelationModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPixelationEngine";
import { MeditationHallsLibrary3D } from "../3-D/index";

const baseModule = createScientificManorPixelationModule(MeditationHallsLibrary3D.spec, 4);

export const MeditationHallsLibraryPixelations = {
  ...baseModule,
};
