/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * PorchPolygons — Scientific Architectural Polygon Mesh & Shading Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.
 */
import { createScientificManorPolygonModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine";
import { Porch3D } from "../3d/index";

const baseModule = createScientificManorPolygonModule(Porch3D.spec);

export const PorchPolygons = {
  ...baseModule,
};
