/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * RuggedPlayFieldPixelations — Scientific Pixelation & Retro Quantization Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPixelationEngine.
 */
import { createScientificManorPixelationModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPixelationEngine";
import { RuggedPlayField3D } from "../3-D/index";

const baseModule = createScientificManorPixelationModule(RuggedPlayField3D.spec, 4);

export const RuggedPlayFieldPixelations = {
  ...baseModule,
  type: "Pixelated" as const,
};
