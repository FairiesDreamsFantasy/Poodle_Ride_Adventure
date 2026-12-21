/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * GrandPlaygroundsMezzaninePixelations — Scientific Pixelation & Retro Quantization Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPixelationEngine.
 */
import { createScientificManorPixelationModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPixelationEngine";
import { GrandPlaygroundsMezzanine3D } from "../3-D/index";

const baseModule = createScientificManorPixelationModule(GrandPlaygroundsMezzanine3D.spec, 4);

export const GrandPlaygroundsMezzaninePixelations = {
  ...baseModule,
};
