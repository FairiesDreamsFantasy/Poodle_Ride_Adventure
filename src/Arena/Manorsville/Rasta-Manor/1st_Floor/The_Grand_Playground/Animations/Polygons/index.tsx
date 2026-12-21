/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * TheGrandPlaygroundPolygons — Scientific Architectural Polygon Mesh & Shading Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.
 */
import { createScientificManorPolygonModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine";
import { TheGrandPlayground3D } from "../3-D/index";

const baseModule = createScientificManorPolygonModule(TheGrandPlayground3D.spec);

export const TheGrandPlaygroundPolygons = {
  ...baseModule,
};
