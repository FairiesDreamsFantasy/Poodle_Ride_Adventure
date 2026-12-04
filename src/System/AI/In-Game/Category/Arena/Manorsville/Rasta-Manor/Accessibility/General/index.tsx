/**
 * System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/Accessibility/General/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Dedicated Information-Input Radar & Spatial Narration Engine for Rasta-Manor
 * and surrounding arenas. Eliminates pseudoscientific generic fallbacks in favor
 * of precise, mathematically anchored architectural and interactive telemetry.
 */

import type { GameState } from '@/src/System/Engine/Core/Types/GameState';
import { AREA_DIMENSIONS, GRID_SIZE } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { CourseGraphEngine } from '@/src/System/Engine/Computer_Science/Course_Graph';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';

export function resolveManorsvilleInputNarration(state: GameState): string {
  const { area, gridX, gridY, direction, level } = state;
  const dims = AREA_DIMENSIONS[area] || { width: GRID_SIZE, height: GRID_SIZE };
  const isSky = level === 'Sky';

  // 1. Check Course Segment / Track telemetry if on a calibrated path
  const seg = CourseGraphEngine.getSegment(area);
  if (seg && seg.isTrackSegment) {
    const progress = CourseGraphEngine.getProgressAlongSegment(area, gridX, gridY);
    const lane = state.currentLane ?? 0;
    const laneName = lane === -1 ? 'Left' : lane === 1 ? 'Right' : 'Center';
    const distText = progress ? ` Approximately ${Math.round(progress.remainingFeet)} feet remaining to the end gate.` : '';
    return `You are inspecting ${seg.name} along axis ${seg.axis}, oriented ${seg.direction} (${seg.bearingDeg}°). Active lane: Lane ${lane + 2} of 3 (${laneName}, 5 feet wide). Surface material: ${seg.surface}.${distText}`;
  }

  // 2. Check Place Resolver metadata for structured exploratory environments
  const place = PlaceResolverGeneralEngine.resolve(area);
  if (place && place.isPathCourse) {
    return `You are inspecting path course ${place.name} (${place.width} by ${place.height} feet, ${place.material} surface, outdoor status: ${place.isOutdoor}).`;
  }

  // 3. Precise Structural Inspection for Rasta-Manor Foyer & Level 0
  if (area === 'Foyer') {
    if (gridX <= 20 && gridY >= 1970) {
      return "You are inspecting the Southwest Rhino Barrier zone in the Foyer. A polished bronze barrier stands 5 feet high protecting the perimeter.";
    }
    if (gridY >= dims.height - 40) {
      return `You are inspecting the North wall of the ${isSky ? 'Sky Foyer' : 'Floor Foyer'}. High blue double doors lead toward the street, flanked by grand architectural windows.`;
    }
    if (gridY <= 40) {
      return `You are inspecting the South wall of the ${isSky ? 'Sky Foyer' : 'Floor Foyer'}. Green and gold striped archways lead into the Rugged Play Field and garden domains.`;
    }
    if (gridX <= 15) {
      return `You are inspecting the West wall of the ${isSky ? 'Sky Foyer' : 'Floor Foyer'}. Elegant wood-paneled trim and historical art pieces line the gallery.`;
    }
    if (gridX >= dims.width - 15) {
      return `You are inspecting the East wall of the ${isSky ? 'Sky Foyer' : 'Floor Foyer'}. The grand tapestry and Mezzanine ascent staircase are anchored here.`;
    }
    return `You are in the grand ${isSky ? 'Sky' : 'Floor'} Foyer (${dims.width} by ${dims.height} feet). The ceiling is soaring with acoustic plaster, and polished porcelain tiles cover the floor. Facing ${direction}.`;
  }

  if (area === 'RuggedPlayField') {
    return `You are inspecting the Rugged Play Field (${dims.width} by ${dims.height} feet). Natural turf underfoot with rugged training obstacles and perimeter safety rails. Facing ${direction}.`;
  }

  if (area === 'SimulatedGardenArea' || area === 'Garden') {
    return `You are inspecting the tranquil Garden area (${dims.width} by ${dims.height} feet). Lush flora, paved stone walkways, and acoustic echo chambers line the perimeter. Facing ${direction}.`;
  }

  // 4. Fallback structural report using exact spatial coordinates (Zero generic "open area" text)
  const relX = Math.round(gridX);
  const relY = Math.round(gridY);
  return `Structural inspection telemetry for ${place?.name || area}: Coordinates X ${relX}, Y ${relY} within a ${dims.width} by ${dims.height} foot architectural enclosure. Surface material: ${place?.material || 'Hardwood'}. Facing ${direction}. All spatial zones are fully mapped and calibrated.`;
}
