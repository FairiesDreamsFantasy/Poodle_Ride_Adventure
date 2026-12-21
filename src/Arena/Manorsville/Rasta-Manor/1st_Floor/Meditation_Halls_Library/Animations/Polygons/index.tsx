/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * MeditationHallsLibraryPolygons — Scientific Architectural Polygon Mesh & Shading Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.
 */
import { createScientificManorPolygonModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine";
import { MeditationHallsLibrary3D } from "../3-D/index";

const baseModule = createScientificManorPolygonModule(MeditationHallsLibrary3D.spec);

export const MeditationHallsLibraryPolygons = {
  ...baseModule,
};
