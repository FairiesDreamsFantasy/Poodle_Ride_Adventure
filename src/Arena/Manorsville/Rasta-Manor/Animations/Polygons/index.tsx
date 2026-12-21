/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * ManorPolygons — Scientific Architectural Polygon Mesh & Shading Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.
 */
import { createScientificManorPolygonModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine";
import { Manor3D } from "../3-D/index";

const baseModule = createScientificManorPolygonModule(Manor3D.spec);

export const ManorPolygons = {
  ...baseModule,
};
