/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * KitchenPixelations — Scientific Pixelation & Retro Quantization Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPixelationEngine.
 */
import { createScientificManorPixelationModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPixelationEngine";
import { Kitchen3D } from "../3-D/index";

const baseModule = createScientificManorPixelationModule(Kitchen3D.spec, 4);

export const KitchenPixelations = {
  ...baseModule,
};
