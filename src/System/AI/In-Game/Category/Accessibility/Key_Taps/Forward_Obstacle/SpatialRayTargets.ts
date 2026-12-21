/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Accessibility/Key_Taps/Forward_Obstacle/SpatialRayTargets.ts
 *
 * Scientific 2D Raycasting Descriptor for Forward Obstacle & Doorway/Barrier Resolution.
 * Distinguishes doors, gates, archways, mirrors, ramps, physical barriers,
 * AI-Generated arena hotspots, and perimeter walls along any compass or Numpad bearing.
 */

import type { GameState } from '@/src/System/Engine/Core/Types/GameState';
import { RaycastingEngine, type Ray2D } from '@/src/System/Engine/Mathematics/Geometry/Raycasting';
import {
  getObstaclesForArena,
  CELLAR_ENTRANCE_SQUARE_MIRROR,
  RHINO_BARRIER,
  type ArenaObstacle,
} from '@/src/System/Building_Blocks/Obstacles/General';
import { SmartArenaRamDisk } from '@/src/System/AI/External/Gemini/Smart_Arenas/RamDisk';
import { SmartArenaSectorGeometryEngine } from '@/src/System/AI/External/Gemini/Smart_Arenas/SectorGeometryEngine';
import {
  CELLAR_DOOR_Y,
  CELLAR_EXTERIOR_MIRROR_X,
  CELLAR_EXTERIOR_MIRROR_Y_MIN,
  CELLAR_EXTERIOR_MIRROR_Y_MAX,
  RAMP_Y_MIN,
  RAMP_Y_MAX,
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Foyer/FoyerConstants';

export type SpatialFeatureKind =
  | 'barrier'
  | 'door'
  | 'gate'
  | 'archway'
  | 'mirror'
  | 'ramp'
  | 'hotspot'
  | 'obstacle'
  | 'boundary';

export interface SpatialRayHitResult {
  kind: SpatialFeatureKind;
  label: string;
  distanceFeet: number;
  wallEdge?: 'North' | 'South' | 'East' | 'West';
}

interface WallSegmentTarget {
  kind: SpatialFeatureKind;
  label: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function classifyObstacleKind(obs: ArenaObstacle): SpatialFeatureKind {
  const haystack = `${obs.id} ${obs.description}`.toLowerCase();
  if (haystack.includes('mirror')) return 'mirror';
  if (haystack.includes('barrier') || haystack.includes('fence') || haystack.includes('railing')) return 'barrier';
  if (haystack.includes('ramp') || haystack.includes('tarcist')) return 'ramp';
  if (haystack.includes('gate')) return 'gate';
  if (haystack.includes('archway')) return 'archway';
  if (haystack.includes('door')) return 'door';
  return 'obstacle';
}

function summarizeObstacleLabel(obs: ArenaObstacle): string {
  const cleanId = obs.id.replace(/_/g, ' ').trim();
  if (obs.id === 'cellar_entrance_square_mirror') {
    return 'exterior 20-foot square mirror on the Cellar Ramp wall';
  }
  if (obs.description && obs.description.length <= 72) {
    return obs.description.replace(/\.$/, '');
  }
  return cleanId;
}

function buildSegmentTargetsForArea(
  area: string,
  level: string,
  width: number,
  height: number
): WallSegmentTarget[] {
  const cx = width / 2;
  const targets: WallSegmentTarget[] = [];

  if (area === 'SelectorHouse' || area === 'Selector_House') {
    targets.push(
      {
        kind: 'gate',
        label: 'East Gate to Do You Remember This (World 1, Level 1 Arena)',
        x1: width,
        y1: 980,
        x2: width,
        y2: 1020,
      },
      {
        kind: 'gate',
        label: 'North Gate to Main Game staging tunnel',
        x1: 980,
        y1: height,
        x2: 1020,
        y2: height,
      },
      {
        kind: 'gate',
        label: 'West Gate 1 to Rasta-Manor',
        x1: 0,
        y1: 1480,
        x2: 0,
        y2: 1520,
      },
      {
        kind: 'gate',
        label: 'West Gate 2 to World 1 Level 1 AI-Generated Arena',
        x1: 0,
        y1: 480,
        x2: 0,
        y2: 520,
      },
      {
        kind: 'door',
        label: 'locked South heavy oak door',
        x1: 980,
        y1: 0,
        x2: 1020,
        y2: 0,
      },
      {
        kind: 'obstacle',
        label: 'futuristic rocket ship display on the West wall',
        x1: 0,
        y1: 1020,
        x2: 0,
        y2: 1480,
      },
      {
        kind: 'mirror',
        label: 'African lion circular artwork on the North wall',
        x1: 10,
        y1: height,
        x2: 100,
        y2: height,
      }
    );
    return targets;
  }

  if (area === 'Foyer') {
    for (const rb of RHINO_BARRIER) {
      targets.push({
        kind: 'barrier',
        label: rb.description,
        x1: rb.x1,
        y1: rb.y1,
        x2: rb.x2,
        y2: rb.y2,
      });
    }
    if (level !== 'Sky') {
      targets.push(
        { kind: 'door', label: 'high blue North doors to the street', x1: cx - 15, y1: height, x2: cx + 15, y2: height },
        { kind: 'archway', label: 'green and gold striped South archway to Rugged Play Field', x1: cx - 15, y1: 0, x2: cx + 15, y2: 0 },
        { kind: 'door', label: 'arched Cellar Door entrance', x1: 2, y1: CELLAR_DOOR_Y, x2: 18, y2: CELLAR_DOOR_Y },
        { kind: 'ramp', label: '19.5-foot Sky Ramp Tarcist entrance', x1: 0, y1: RAMP_Y_MIN, x2: 0, y2: RAMP_Y_MAX },
        {
          kind: 'mirror',
          label: 'exterior 20-foot square mirror on the Cellar Ramp wall',
          x1: CELLAR_EXTERIOR_MIRROR_X,
          y1: CELLAR_EXTERIOR_MIRROR_Y_MIN,
          x2: CELLAR_EXTERIOR_MIRROR_X,
          y2: CELLAR_EXTERIOR_MIRROR_Y_MAX,
        }
      );
    } else {
      targets.push(
        { kind: 'archway', label: 'West archway to the Grand Playground perimeter', x1: 0, y1: 1320, x2: 0, y2: 1340 },
        { kind: 'ramp', label: 'Sky Ramp Tarcist descent', x1: 0, y1: 1320, x2: 20, y2: 1341 },
        { kind: 'barrier', label: 'West perimeter glass barrier with brass rail', x1: 90, y1: 90, x2: 90, y2: height - 90 },
        { kind: 'barrier', label: 'East perimeter glass barrier with brass rail', x1: width - 90, y1: 90, x2: width - 90, y2: height - 90 },
        { kind: 'barrier', label: 'South perimeter glass barrier with brass rail', x1: 90, y1: 90, x2: width - 90, y2: 90 },
        { kind: 'barrier', label: 'North perimeter glass barrier with brass rail', x1: 90, y1: height - 90, x2: width - 90, y2: height - 90 }
      );
    }
    return targets;
  }

  if (area === 'FrontPorch') {
    targets.push(
      { kind: 'door', label: 'Rasta-Manor house doors', x1: cx - 15, y1: 0, x2: cx + 15, y2: 0 },
      { kind: 'archway', label: 'red brick sidewalk', x1: 0, y1: height, x2: width, y2: height }
    );
  } else if (area === 'BackPorch') {
    targets.push(
      { kind: 'door', label: 'Rasta-Manor house doors', x1: cx - 15, y1: height, x2: cx + 15, y2: height },
      { kind: 'archway', label: 'Garden of Peace opening', x1: 0, y1: 0, x2: width, y2: 0 }
    );
  } else if (area === 'Garden') {
    targets.push(
      { kind: 'door', label: 'rainbow glass doors to Meditation Hall', x1: cx - 20, y1: height, x2: cx + 20, y2: height },
      { kind: 'barrier', label: '40-foot South garden barrier overlooking the railway', x1: 0, y1: 0, x2: width, y2: 0 }
    );
  } else if (area === 'AIGeneratedLevel' || area.startsWith('ai_gen_')) {
    const geom = SmartArenaSectorGeometryEngine.buildSectorGeometry(area);
    if (geom) {
      for (const arch of geom.doorways) {
        targets.push({
          kind: 'archway',
          label: arch.label,
          x1: arch.x1,
          y1: arch.y1,
          x2: arch.x2,
          y2: arch.y2,
        });
      }
      for (const portal of geom.portals) {
        targets.push({
          kind: 'gate',
          label: portal.label,
          x1: portal.x1,
          y1: portal.y1,
          x2: portal.x2,
          y2: portal.y2,
        });
      }
    }
  }

  return targets;
}

export function castForwardSpatialRay(
  state: GameState,
  width: number,
  height: number
): {
  boundaryHit: SpatialRayHitResult;
  nearestFeatureHit: SpatialRayHitResult | null;
  nearestHotspotHit: SpatialRayHitResult | null;
} {
  const level = (state.level || 'Floor') as 'Floor' | 'Sky' | 'Cellar';
  const dirVec = RaycastingEngine.computeHeadingUnitVector(state.rotation, state.direction);
  const ray: Ray2D = {
    origin: { x: state.gridX, y: state.gridY },
    direction: dirVec,
  };

  // 1. Perimeter enclosure wall intersection
  const rawBounds = RaycastingEngine.intersectRayBounds2D(ray, width, height);
  const wallEdge = rawBounds.wallEdge || 'North';
  let boundaryLabel = `${wallEdge} perimeter wall`;

  if (state.area === 'AIGeneratedLevel' || state.area.startsWith('ai_gen_')) {
    const geom = SmartArenaSectorGeometryEngine.buildSectorGeometry(state.area);
    const sector = geom?.sector || SmartArenaRamDisk.getActiveSector();
    const arenaLabel = sector?.name || 'AI-Generated Arena';
    const hasSouthPortal = Boolean(geom?.portals.some((p) => p.direction === 'South'));
    const edgePortal = geom?.portals.find((p) => p.direction === wallEdge);
    if (wallEdge === 'South' && !hasSouthPortal) {
      boundaryLabel = `solid South perimeter wall of ${arenaLabel} (no South exit)`;
    } else if (edgePortal) {
      boundaryLabel = `${wallEdge} perimeter wall of ${arenaLabel} (${edgePortal.label} centered on this wall)`;
    } else {
      boundaryLabel = `${wallEdge} perimeter wall of ${arenaLabel}`;
    }
  } else if (state.area === 'SelectorHouse' || state.area === 'Selector_House') {
    boundaryLabel = `${wallEdge} wall of the Selector House`;
  }

  const boundaryHit: SpatialRayHitResult = {
    kind: 'boundary',
    label: boundaryLabel,
    distanceFeet: rawBounds.hit ? rawBounds.distance : 0,
    wallEdge,
  };

  // 2. Interior architectural obstacles & barriers (AABB raycasting)
  const candidates: SpatialRayHitResult[] = [];
  const obstacles = [...getObstaclesForArena(state.area, level)];
  if (state.area === 'AIGeneratedLevel' || state.area.startsWith('ai_gen_')) {
    const geom = SmartArenaSectorGeometryEngine.buildSectorGeometry(state.area);
    if (geom) {
      for (const slab of geom.interiorWalls) {
        obstacles.push({
          id: slab.id,
          area: state.area,
          level,
          xMin: slab.xMin,
          xMax: slab.xMax,
          yMin: slab.yMin,
          yMax: slab.yMax,
          description: slab.description,
          isWall: true,
        });
      }
    }
  }
  if (state.area === 'Foyer' && level === 'Floor') {
    obstacles.push({
      id: CELLAR_ENTRANCE_SQUARE_MIRROR.id,
      area: 'Foyer',
      level: 'Floor',
      xMin: CELLAR_ENTRANCE_SQUARE_MIRROR.x,
      xMax: CELLAR_ENTRANCE_SQUARE_MIRROR.x,
      yMin: CELLAR_ENTRANCE_SQUARE_MIRROR.yMin,
      yMax: CELLAR_ENTRANCE_SQUARE_MIRROR.yMax,
      description: CELLAR_ENTRANCE_SQUARE_MIRROR.description,
      isWall: true,
    });
  }

  for (const obs of obstacles) {
    const obsCx = (obs.xMin + obs.xMax) / 2;
    const obsCy = (obs.yMin + obs.yMax) / 2;
    const forwardDot = (obsCx - state.gridX) * dirVec.x + (obsCy - state.gridY) * dirVec.y;
    const hit = RaycastingEngine.intersectRayAABB2D(ray, obs.xMin, obs.xMax, obs.yMin, obs.yMax);
    if (hit.hit && Number.isFinite(hit.distance) && (hit.distance > 0.25 || forwardDot > 0)) {
      candidates.push({
        kind: classifyObstacleKind(obs),
        label: summarizeObstacleLabel(obs),
        distanceFeet: hit.distance,
      });
    }
  }

  // 3. Doorway, gate, archway & wall decor line-segment intersections
  const segments = buildSegmentTargetsForArea(state.area, level, width, height);
  for (const seg of segments) {
    const segCx = (seg.x1 + seg.x2) / 2;
    const segCy = (seg.y1 + seg.y2) / 2;
    const forwardDot = (segCx - state.gridX) * dirVec.x + (segCy - state.gridY) * dirVec.y;
    const hit = RaycastingEngine.intersectRaySegment2D(ray, seg.x1, seg.y1, seg.x2, seg.y2);
    if (hit.hit && Number.isFinite(hit.distance) && (hit.distance > 0.25 || forwardDot >= 0)) {
      candidates.push({
        kind: seg.kind,
        label: seg.label,
        distanceFeet: hit.distance,
      });
    }
  }

  candidates.sort((a, b) => a.distanceFeet - b.distanceFeet);

  // 4. Smart Arena Hotspot cone / ray intersection (for AI-Generated arenas)
  let nearestHotspotHit: SpatialRayHitResult | null = null;
  if (state.area === 'AIGeneratedLevel' || state.area.startsWith('ai_gen_')) {
    const activeArena = SmartArenaRamDisk.getActiveArena();
    const spots = activeArena?.hotspots || [];
    for (const spot of spots) {
      const hit = RaycastingEngine.intersectRayCircle2D(ray, spot.x, spot.y, 28);
      const forwardDot = (spot.x - state.gridX) * dirVec.x + (spot.y - state.gridY) * dirVec.y;
      if (hit.hit && forwardDot > 0) {
        if (!nearestHotspotHit || hit.distance < nearestHotspotHit.distanceFeet) {
          nearestHotspotHit = {
            kind: 'hotspot',
            label: `${spot.type.replace(/_/g, ' ')} hotspot`,
            distanceFeet: hit.distance,
          };
        }
      }
    }
  }

  return {
    boundaryHit,
    nearestFeatureHit: candidates[0] ?? null,
    nearestHotspotHit,
  };
}
