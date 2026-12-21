/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * SKY_FOYER_POLYGONS — Scientific Architectural Polygon Mesh & Shading Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.
 */
import { createScientificManorPolygonModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine";
import { SkyFoyer3D } from "../3-D/index";

const baseModule = createScientificManorPolygonModule(SkyFoyer3D.spec);

export const SKY_FOYER_POLYGONS = {
  ...baseModule,
};
