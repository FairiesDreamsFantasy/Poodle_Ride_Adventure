/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * RuggedPlayFieldPolygons — Scientific Architectural Polygon Mesh & Shading Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.
 */
import { createScientificManorPolygonModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine";
import { RuggedPlayField3D } from "../3-D/index";

const baseModule = createScientificManorPolygonModule(RuggedPlayField3D.spec);

export const RuggedPlayFieldPolygons = {
  ...baseModule,
  type: "Polygonal" as const,
};
