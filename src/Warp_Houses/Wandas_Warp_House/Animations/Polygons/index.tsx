/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * PolygonsAnimations — Scientific Architectural Polygon Mesh & Shading Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.
 */
import { createScientificManorPolygonModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine";
import { ThreeDAnimations } from "../3-D/index";

const baseModule = createScientificManorPolygonModule(ThreeDAnimations.spec);

export const PolygonsAnimations = {
  ...baseModule,
};
