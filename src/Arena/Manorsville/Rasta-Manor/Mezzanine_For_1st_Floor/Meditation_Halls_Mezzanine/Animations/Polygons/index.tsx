/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * MeditationHallsMezzaninePolygons — Scientific Architectural Polygon Mesh & Shading Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.
 */
import { createScientificManorPolygonModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine";
import { MeditationHallsMezzanine3D } from "../3-D/index";

const baseModule = createScientificManorPolygonModule(MeditationHallsMezzanine3D.spec);

export const MeditationHallsMezzaninePolygons = {
  ...baseModule,
};
