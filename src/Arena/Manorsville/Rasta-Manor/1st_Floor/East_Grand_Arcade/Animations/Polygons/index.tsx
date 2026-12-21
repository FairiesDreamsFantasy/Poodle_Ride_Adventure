/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * EastGrandArcadePolygons — Scientific Architectural Polygon Mesh & Shading Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.
 */
import { createScientificManorPolygonModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine";
import { EastGrandArcade3D } from "../3-D/index";

const baseModule = createScientificManorPolygonModule(EastGrandArcade3D.spec);

export const EastGrandArcadePolygons = {
  ...baseModule,
};
