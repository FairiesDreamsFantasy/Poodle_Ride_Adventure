/**
 * System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Accessibility/General/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Dedicated Information-Input Radar & Spatial Narration Engine for Rasta-Manor
 * and surrounding arenas. Eliminates pseudoscientific generic fallbacks in favor
 * of precise, mathematically anchored architectural and interactive telemetry.
 */

import type { GameState } from '@/src/System/Engine/Core/Types/GameState';
import { CourseGraphEngine } from '@/src/System/Engine/Computer_Science/Course_Graph';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { SmartArenaSectorGeometryEngine } from '@/src/System/AI/External/Gemini/Smart_Arenas/SectorGeometryEngine';

export function resolveManorsvilleInputNarration(state: GameState): string {
  const { area, gridX, gridY, direction, level } = state;
  const place = PlaceResolverGeneralEngine.resolve(area);
  const dims = { width: place.width, height: place.height };
  const isSky = level === 'Sky';

  // 1. Check Course Segment / Track telemetry if on a calibrated path
  const seg = CourseGraphEngine.getSegment(area);
  if (seg && seg.isTrackSegment) {
    const progress = CourseGraphEngine.getProgressAlongSegment(area, gridX, gridY);
    const lane = state.currentLane ?? 0;
    const laneName = lane === -1 ? 'Left' : lane === 1 ? 'Right' : 'Center';
    const laneCount = seg.laneCount || place.laneCount || 3;
    const laneWidth = seg.laneWidthFeet || place.laneWidthFeet || 5;
    const distText = progress ? ` Approximately ${Math.round(progress.remainingFeet)} feet remaining to the end gate.` : '';
    return `You are inspecting ${seg.name} along axis ${seg.axis}, oriented ${seg.direction} (${seg.bearingDeg}°). Active lane: Lane ${lane + 2} of ${laneCount} (${laneName}, ${laneWidth} feet wide). Surface material: ${seg.surface}.${distText}`;
  }

  // 2. Check Place Resolver metadata for structured exploratory environments
  if (place && place.isPathCourse) {
    return `You are inspecting path course ${place.name} (${place.width} by ${place.height} feet, ${place.material} surface, outdoor status: ${place.isOutdoor}).`;
  }

  // 2b. Selector House & Live AI-Generated Arena Inspection
  if (area === 'SelectorHouse' || area === 'Selector_House') {
    return `You are inspecting the Selector House (${dims.width} by ${dims.height} feet, 4x4 green and black glass tiles). Active gates: East Gate (Y980-1020) to World 1 Level 1 Arena, North Gate (X980-1020) to Main Game, West Gate 1 (Y1480-1520) to Rasta-Manor, West Gate 2 (Y480-520) to World 1 Level 1 AI-Generated Arena, and locked South Oak Door (X980-1020). Coordinates X ${Math.round(gridX)}, Y ${Math.round(gridY)}, facing ${direction}.`;
  }

  if (area === 'AIGeneratedLevel' || area.startsWith('ai_gen_')) {
    const geom = SmartArenaSectorGeometryEngine.buildSectorGeometry(area);
    const sector = geom?.sector;
    const sectorPos = geom ? `Sector ${geom.sectorIndex + 1} of ${geom.totalSectors} (Grid ${geom.gridCol},${geom.gridRow})` : 'Sector 1';
    const hasSouthPortal = Boolean(geom?.portals.some((p) => p.direction === 'South'));
    const southClause = hasSouthPortal ? '' : ' Solid South perimeter enclosure (no South exit).';
    const portalDesc = geom?.portals.length
      ? ` Active gateways: ${geom.portals.map((p) => `${p.direction} to ${p.targetSectorName}`).join('; ')}.`
      : '';
    const sceneryList = sector?.visuals?.scenery?.length
      ? ` Scenery features: ${sector.visuals.scenery.join(', ')}.`
      : '';
    return `You are inspecting World 1, Level 1 AI-Generated Arena "${sector?.name || place.name}", ${sectorPos} (${dims.width} by ${dims.height} feet, ${sector?.movementMode || 'Exploratory'} mode, ${sector?.surfaceType || place.material} surface).${southClause}${portalDesc} Coordinates X ${Math.round(gridX)}, Y ${Math.round(gridY)}, facing ${direction}.${sceneryList}`;
  }

  // 3. Precise Structural Inspection for Rasta-Manor Foyer, Cellar Ramp, & Level 0
  if (area === 'Foyer') {
    if (level === 'Cellar') {
      if (gridX <= 20 && gridY >= 1930 && gridY <= 1980) {
        return "You are inspecting the deepened 50-foot Cellar Ramp Tarcist ascent zone (X1-20, Y1930-1980). Ascend South along the 19.5-foot ramp corridor to emerge onto the Floor Foyer landing, or travel North into Cellar B1.";
      }
      return `You are on the Cellar Ramp approach beneath the Foyer (X ${Math.round(gridX)}, Y ${Math.round(gridY)}), facing ${direction}.`;
    }

    if (!isSky && gridX >= 18 && gridX <= 32 && gridY >= 1340 && gridY <= 1360) {
      return "You are inspecting the exterior wall of the Cellar Ramp entrance (X20, Y1340-1360). A framed 20-foot by 20-foot square mirror is mounted cleanly against the exterior ramp structure wall featuring a blue and black triangular pattern, reflecting the checked Floor Foyer.";
    }
    if (!isSky && gridX <= 20 && gridY >= 1340 && gridY <= 1390) {
      return "You are inspecting the deepened 50-foot Cellar Ramp Tarcist descent zone (X1-20, Y1340-1390). Continue North through the 19.5-foot corridor to descend smoothly into Cellar B1.";
    }
    if (!isSky && gridX <= 24 && gridY >= 1300 && gridY < 1340) {
      return "You are on the Floor Foyer Cellar Landing (Y1300-1340). Ahead at Y1320 stands the 16-foot arched Cellar Door (X2-18), with the 20-foot by 20-foot square mirror mounted on the exterior ramp wall featuring a blue and black triangular pattern at X20 (Y1340-1360).";
    }
    if (gridX <= 20 && gridY >= 1970) {
      return "You are inspecting the Northwest Rhino Barrier and Sky Ramp opening in the Foyer. A 10-foot protective barrier stands above the 19.5-foot Sky Ramp Tarcist (Y1920-1980).";
    }
    if (gridY >= dims.height - 40) {
      return `You are inspecting the North wall of the ${isSky ? 'Sky Foyer' : 'Floor Foyer'}. High blue double doors lead toward the street, flanked by grand architectural windows.`;
    }
    if (gridY <= 40) {
      return `You are inspecting the South wall of the ${isSky ? 'Sky Foyer' : 'Floor Foyer'}. Green and gold striped archways lead into the Rugged Play Field and garden domains.`;
    }
    if (gridX <= 15) {
      if (!isSky) {
        return "You are inspecting the West wall of the Floor Foyer. It features a massive high-quality silver mirror with an ornate frame carved from rare iridescent wood that reflects the rainbow walls of the foyer, creating a kaleidoscopic effect of light and color, alongside the Sky Ramp (19.5ft Tarcist) and the Cellar Ramp exterior wall featuring a blue and black triangular pattern with a mounted 20-foot by 20-foot square mirror (X20, Y1340-1360).";
      }
      return "You are inspecting the West wall of the Sky Foyer. Elegant glass barriers and brass railings line the perimeter walkway.";
    }
    if (gridX >= dims.width - 15) {
      return `You are inspecting the East wall of the ${isSky ? 'Sky Foyer' : 'Floor Foyer'}. The grand tapestry and Mezzanine ascent staircase are anchored here.`;
    }
    return `You are in the grand ${isSky ? 'Sky' : 'Floor'} Foyer (${dims.width} by ${dims.height} feet). The ceiling is soaring with acoustic plaster, and polished porcelain tiles cover the floor. Facing ${direction}.`;
  }

  if (area === 'Cellar') {
    if (gridX <= 25 && gridY >= 1925) {
      return "You are at the Northwest indigo Cellar Ramp landing in Cellar B1 (X1-20, Y1930-2000). Head South past Y1930 into the deepened 50-foot Tarcist ramp to ascend back to the Floor Foyer, or turn East toward the Boiler Room.";
    }
    if (gridY >= dims.height - 20) {
      return "You are inspecting the North stone wall of Cellar B1 near the Boiler Room gateway. Facing " + direction + ".";
    }
    return `You are inspecting Rasta-Manor Cellar B1 (${dims.width} by ${dims.height} feet). Cool stone walls and storage shelving line the perimeter, with the 50-foot Cellar Ramp Tarcist access at the Northwest corner. Facing ${direction}.`;
  }

  if (area === 'CellarRamp') {
    return `You are inspecting the Cellar Ramp structure (19.5 feet wide with deepened 50-foot Tarcist warp zones linking Floor Foyer Y1340-1390 and Cellar B1 Y1930-1980). A 20-foot by 20-foot square mirror is mounted on its exterior Floor entrance wall featuring a blue and black triangular pattern at X20, Y1340-1360. Facing ${direction}.`;
  }

  if (area === 'RuggedPlayField') {
    return `You are inspecting the Rugged Play Field (${dims.width} by ${dims.height} feet). Natural turf underfoot with rugged training obstacles and perimeter safety rails. Facing ${direction}.`;
  }

  if (area === 'SimulatedGardenArea' || area === 'Garden') {
    return `You are inspecting the tranquil Garden area (${dims.width} by ${dims.height} feet). Lush flora, paved stone walkways, and acoustic echo chambers line the perimeter. Facing ${direction}.`;
  }

  if (area === 'DishWasherArea') {
    return `You are inspecting the Dishwasher Room (${dims.width} by ${dims.height} feet). Insulated pipes run along the North wall to each dishwasher with a red Hot Water Supply valve turned ON. Facing ${direction}.`;
  }

  // 4. Fallback structural report using exact spatial coordinates (Zero generic "open area" text)
  const relX = Math.round(gridX);
  const relY = Math.round(gridY);
  return `Structural inspection telemetry for ${place?.name || area}: Coordinates X ${relX}, Y ${relY} on ${level || 'Floor'} level within a ${dims.width} by ${dims.height} foot architectural enclosure. Surface material: ${place?.material || 'Hardwood'}. Facing ${direction}. All spatial zones are fully mapped and calibrated.`;
}
