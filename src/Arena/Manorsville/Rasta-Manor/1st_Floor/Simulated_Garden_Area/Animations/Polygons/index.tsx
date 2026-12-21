/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * SIMULATED_GARDEN_AREA_POLYGONS — Scientific Architectural Polygon Mesh & Shading Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.
 */
import { createScientificManorPolygonModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine";
import { SimulatedGardenArea3D } from "../3-D/index";

const baseModule = createScientificManorPolygonModule(SimulatedGardenArea3D.spec);

export const SIMULATED_GARDEN_AREA_POLYGONS = {
  ...baseModule,
};
