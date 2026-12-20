/**
 * WestCommunalSpacePolygons — Scientific Architectural Polygon Mesh & Shading Module
 * Fortified via Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.
 */
import { createScientificManorPolygonModule } from "@/src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine";
import { WestCommunalSpace3D } from "../3-D/index";

const baseModule = createScientificManorPolygonModule(WestCommunalSpace3D.spec);

export const WestCommunalSpacePolygons = {
  ...baseModule,
};
