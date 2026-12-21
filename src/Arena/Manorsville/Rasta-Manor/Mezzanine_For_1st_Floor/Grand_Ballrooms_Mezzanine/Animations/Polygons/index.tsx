/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * GrandBallroomsMezzaninePolygons — Scientific Architectural Polygon Mesh & Shading Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.
 */
import { createScientificManorPolygonModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine";
import { GrandBallroomsMezzanine3D } from "../3-D/index";

const baseModule = createScientificManorPolygonModule(GrandBallroomsMezzanine3D.spec);

export const GrandBallroomsMezzaninePolygons = {
  ...baseModule,
};
