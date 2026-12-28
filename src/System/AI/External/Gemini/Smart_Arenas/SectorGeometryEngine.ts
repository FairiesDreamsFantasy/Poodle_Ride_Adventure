/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Smart_Arenas/SectorGeometryEngine.ts
 *
 * Deterministic physical & topological sector geometry resolver for AI-Generated worlds.
 * Converts SmartArenaSector dimensions & movement modes into real walkable interior walls,
 * 90-foot arched doorways, 3-lane PathBased corridors, and multi-sector portal gates—
 * ensuring exploratory & hybrid AI arenas are rich multi-chamber worlds rather than 4-walled boxes.
 */

import { SmartArenaConfig, SmartArenaSector, SectorPortalDirection } from './Types';
import { SmartArenaRamDisk } from './RamDisk';
import {
  ArenaGraphEdge,
  ArenaGraphNode,
  BspPartitionEngine,
  GraphPathfindingEngine,
} from '../Computer_Science';

export interface InteriorWallSlab {
  id: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  description: string;
}

export interface InteriorDoorwayArch {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
}

export interface SectorPortalGate {
  id: string;
  direction: SectorPortalDirection;
  targetAreaId: string;
  targetSectorIndex: number;
  targetSectorName: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  spawnX: number;
  spawnY: number;
  label: string;
  isNextLevelGateway?: boolean;
}

export interface ActiveSectorGeometry {
  arena: SmartArenaConfig;
  sector: SmartArenaSector;
  sectorIndex: number;
  totalSectors: number;
  gridCol: number;
  gridRow: number;
  interiorWalls: InteriorWallSlab[];
  doorways: InteriorDoorwayArch[];
  portals: SectorPortalGate[];
  pathReachableFromSpawnToExit: boolean;
}

export class SmartArenaSectorGeometryEngine {
  private static readonly MAX_CACHE_ENTRIES = 16;
  private static geometryCache: Map<string, ActiveSectorGeometry> = new Map();

  public static clearCache(): void {
    this.geometryCache.clear();
  }

  public static findSectorByAreaId(
    areaId: string,
    arenaOverride?: SmartArenaConfig | null
  ): { arena: SmartArenaConfig; sector: SmartArenaSector; sectorIndex: number } | null {
    const arena = arenaOverride || SmartArenaRamDisk.getActiveArena();
    if (!arena || !Array.isArray(arena.sectors) || arena.sectors.length === 0) {
      return null;
    }

    if (areaId === 'AIGeneratedLevel') {
      return { arena, sector: arena.sectors[0], sectorIndex: 0 };
    }

    const idx = arena.sectors.findIndex((s) => s.placeId === areaId);
    if (idx >= 0) {
      return { arena, sector: arena.sectors[idx], sectorIndex: idx };
    }

    // Parse suffix ai_gen_sector_{arenaId}_{1-based}
    const match = areaId.match(/^ai_gen_sector_\d+_(\d+)$/);
    if (match) {
      const parsedIdx = Math.max(0, Math.min(arena.sectors.length - 1, Number(match[1]) - 1));
      return { arena, sector: arena.sectors[parsedIdx], sectorIndex: parsedIdx };
    }

    return { arena, sector: arena.sectors[0], sectorIndex: 0 };
  }

  private static resolveSectorGridCoord(
    sector: SmartArenaSector,
    sectorIndex: number,
    totalSectors: number
  ): { col: number; row: number } {
    if (sector.gridPosition) {
      return sector.gridPosition;
    }
    const gridCols = Math.max(1, Math.ceil(Math.sqrt(totalSectors)));
    return {
      col: sectorIndex % gridCols,
      row: Math.floor(sectorIndex / gridCols),
    };
  }

  private static resolvePlanarNeighbors(
    arena: SmartArenaConfig,
    sector: SmartArenaSector,
    sectorIndex: number
  ): Partial<Record<SectorPortalDirection, { targetSector: SmartArenaSector; targetIndex: number }>> {
    const totalSectors = arena.sectors.length;
    const neighbors: Partial<Record<SectorPortalDirection, { targetSector: SmartArenaSector; targetIndex: number }>> = {};

    const resolveTarget = (targetAreaId?: string) => {
      if (!targetAreaId) return undefined;
      const idx = arena.sectors.findIndex((s, i) => (i === 0 ? targetAreaId === 'AIGeneratedLevel' || s.placeId === targetAreaId : s.placeId === targetAreaId));
      if (idx < 0 || idx === sectorIndex) return undefined;
      return { targetSector: arena.sectors[idx], targetIndex: idx };
    };

    // 1. Prefer explicit 2D planar portal map when present (guarding Sector 0 South closed)
    if (sector.portals && Object.keys(sector.portals).length > 0) {
      const n = resolveTarget(sector.portals.North);
      const s = sectorIndex === 0 ? undefined : resolveTarget(sector.portals.South);
      const e = resolveTarget(sector.portals.East);
      const w = resolveTarget(sector.portals.West);
      if (n) neighbors.North = n;
      if (s) neighbors.South = s;
      if (e) neighbors.East = e;
      if (w) neighbors.West = w;
      return neighbors;
    }

    // 2. Deterministic 2D lattice fallback by (col, row) for older serialized arenas
    const myCoord = this.resolveSectorGridCoord(sector, sectorIndex, totalSectors);
    arena.sectors.forEach((candidate, idx) => {
      if (idx === sectorIndex) return;
      const cCoord = this.resolveSectorGridCoord(candidate, idx, totalSectors);
      if (cCoord.col === myCoord.col + 1 && cCoord.row === myCoord.row) {
        neighbors.East = { targetSector: candidate, targetIndex: idx };
      } else if (cCoord.col === myCoord.col - 1 && cCoord.row === myCoord.row) {
        neighbors.West = { targetSector: candidate, targetIndex: idx };
      } else if (cCoord.col === myCoord.col && cCoord.row === myCoord.row + 1) {
        neighbors.North = { targetSector: candidate, targetIndex: idx };
      } else if (sectorIndex > 0 && cCoord.col === myCoord.col && cCoord.row === myCoord.row - 1) {
        neighbors.South = { targetSector: candidate, targetIndex: idx };
      }
    });

    return neighbors;
  }

  public static buildSectorGeometry(
    areaId: string,
    arenaOverride?: SmartArenaConfig | null
  ): ActiveSectorGeometry | null {
    const rev = arenaOverride ? -1 : SmartArenaRamDisk.getRevision();
    const fastKey = !arenaOverride ? `${rev}|${areaId}` : null;
    if (fastKey) {
      const cached = this.geometryCache.get(fastKey);
      if (cached) return cached;
    }

    const found = this.findSectorByAreaId(areaId, arenaOverride);
    if (!found) return null;

    const { arena, sector, sectorIndex } = found;
    const totalSectors = arena.sectors.length;
    const width = Math.max(80, Math.round(sector.widthFeet || 1600));
    const height = Math.max(80, Math.round(sector.lengthFeet || 1200));
    const seed = (arena.id || 1) * 101 + (sectorIndex + 1) * 37;
    const { col: gridCol, row: gridRow } = this.resolveSectorGridCoord(sector, sectorIndex, totalSectors);

    const interiorWalls: InteriorWallSlab[] = [];
    const doorways: InteriorDoorwayArch[] = [];
    const portals: SectorPortalGate[] = [];

    // Interior BSP partition walls & open doorways for Exploratory / Hybrid arenas
    if (sector.movementMode !== 'Path' && width >= 300 && height >= 420) {
      const bsp = BspPartitionEngine.generateWorldTopology(seed, width, height, 2);
      const band1Y = Math.round(height * 0.34);
      const band2Y = Math.round(height * 0.68);
      const halfDoor = 45; // 90-foot generous unobstructed doorway

      const door1CenterX = Math.max(
        90,
        Math.min(width - 90, Math.round(width * (0.28 + ((seed % 5) * 0.11))))
      );
      const door2CenterX = Math.max(
        90,
        Math.min(width - 90, Math.round(width * (0.72 - ((seed % 4) * 0.12))))
      );

      // South Gallery Partition Wall (with 90ft doorway)
      if (door1CenterX - halfDoor > 16) {
        interiorWalls.push({
          id: `${sector.id}_wall_s_left`,
          xMin: 0,
          xMax: door1CenterX - halfDoor,
          yMin: band1Y - 4,
          yMax: band1Y + 4,
          description: `a sculpted ${sector.material} gallery partition wall on the left`,
        });
      }
      if (door1CenterX + halfDoor < width - 16) {
        interiorWalls.push({
          id: `${sector.id}_wall_s_right`,
          xMin: door1CenterX + halfDoor,
          xMax: width,
          yMin: band1Y - 4,
          yMax: band1Y + 4,
          description: `a sculpted ${sector.material} gallery partition wall on the right`,
        });
      }
      doorways.push({
        id: `${sector.id}_arch_1`,
        x1: door1CenterX - halfDoor,
        y1: band1Y,
        x2: door1CenterX + halfDoor,
        y2: band1Y,
        label: `90-foot ${bsp.rooms[0]?.label || 'Courtyard'} archway`,
      });

      // North Sanctuary Partition Wall (with 90ft doorway)
      if (door2CenterX - halfDoor > 16) {
        interiorWalls.push({
          id: `${sector.id}_wall_n_left`,
          xMin: 0,
          xMax: door2CenterX - halfDoor,
          yMin: band2Y - 4,
          yMax: band2Y + 4,
          description: `a ${sector.material} sanctuary partition wall on the left`,
        });
      }
      if (door2CenterX + halfDoor < width - 16) {
        interiorWalls.push({
          id: `${sector.id}_wall_n_right`,
          xMin: door2CenterX + halfDoor,
          xMax: width,
          yMin: band2Y - 4,
          yMax: band2Y + 4,
          description: `a ${sector.material} sanctuary partition wall on the right`,
        });
      }
      doorways.push({
        id: `${sector.id}_arch_2`,
        x1: door2CenterX - halfDoor,
        y1: band2Y,
        x2: door2CenterX + halfDoor,
        y2: band2Y,
        label: `90-foot ${bsp.rooms[1]?.label || 'Sanctuary'} archway`,
      });

      // Middle Pavilion Pillar between the two partition walls (creates depth without blocking East/West center portals)
      const pillarX = Math.round(width * 0.5);
      const midY = Math.round((band1Y + band2Y) * 0.5);
      interiorWalls.push({
        id: `${sector.id}_center_pillar`,
        xMin: pillarX - 24,
        xMax: pillarX + 24,
        yMin: midY - 24,
        yMax: midY + 24,
        description: `an acoustic central ${sector.material} courtyard column`,
      });
    } else if (sector.movementMode === 'Path' && width >= 80 && height >= 800) {
      // Edge distance posts along PathBased tracks (center lanes remain completely clear for galloping)
      const postCount = 3;
      for (let i = 1; i <= postCount; i++) {
        const py = Math.round((height / (postCount + 1)) * i);
        const sideX = i % 2 === 1 ? 10 : width - 22;
        interiorWalls.push({
          id: `${sector.id}_track_marker_${i}`,
          xMin: sideX,
          xMax: sideX + 12,
          yMin: py - 8,
          yMax: py + 8,
          description: `a calibrated trackside distance gate post`,
        });
      }
    }

    // Build 2D Planar Portal Gates (North, South, East, West)
    const portalHalfW = Math.min(60, Math.max(24, Math.floor(width * 0.18)));
    const portalHalfH = Math.min(60, Math.max(24, Math.floor(height * 0.14)));
    const centerX = Math.round(width * 0.5);
    const centerY = Math.round(height * 0.5);
    const neighbors = this.resolvePlanarNeighbors(arena, sector, sectorIndex);

    const resolveTargetAreaId = (targetSector: SmartArenaSector, targetIndex: number): string =>
      targetIndex === 0 ? 'AIGeneratedLevel' : (targetSector.placeId || `ai_gen_sector_${arena.id}_${targetIndex + 1}`);

    if (neighbors.North) {
      const { targetSector, targetIndex } = neighbors.North;
      const targetW = Math.max(80, Math.round(targetSector.widthFeet || 1200));
      portals.push({
        id: `${sector.id}_north_portal`,
        direction: 'North',
        targetAreaId: resolveTargetAreaId(targetSector, targetIndex),
        targetSectorIndex: targetIndex,
        targetSectorName: targetSector.name,
        x1: centerX - portalHalfW,
        y1: height,
        x2: centerX + portalHalfW,
        y2: height,
        spawnX: Math.round(targetW * 0.5),
        spawnY: 32,
        label: `North Sector Gateway to ${targetSector.name} (Sector ${targetIndex + 1} of ${totalSectors})`,
      });
    } else if (sectorIndex === totalSectors - 1) {
      // Frontier sector North Progression Gateway advances to the next AI-Generated Level
      const nextLevelNum = (arena.id || 1) + 1;
      portals.push({
        id: `${sector.id}_next_level_portal`,
        direction: 'North',
        targetAreaId: 'AI_GEN_NEXT_LEVEL',
        targetSectorIndex: 0,
        targetSectorName: `AI-Generated Level ${nextLevelNum}`,
        x1: centerX - portalHalfW,
        y1: height,
        x2: centerX + portalHalfW,
        y2: height,
        spawnX: centerX,
        spawnY: 24,
        label: `North Progression Gateway to AI-Generated Level ${nextLevelNum}`,
        isNextLevelGateway: true,
      });
    }

    // Sector 0 strictly has NO South exit
    if (neighbors.South && sectorIndex > 0) {
      const { targetSector, targetIndex } = neighbors.South;
      const targetW = Math.max(80, Math.round(targetSector.widthFeet || 1200));
      const targetH = Math.max(80, Math.round(targetSector.lengthFeet || 1200));
      portals.push({
        id: `${sector.id}_south_portal`,
        direction: 'South',
        targetAreaId: resolveTargetAreaId(targetSector, targetIndex),
        targetSectorIndex: targetIndex,
        targetSectorName: targetSector.name,
        x1: centerX - portalHalfW,
        y1: 0,
        x2: centerX + portalHalfW,
        y2: 0,
        spawnX: Math.round(targetW * 0.5),
        spawnY: Math.max(40, targetH - 36),
        label: `South Sector Gateway to ${targetSector.name} (Sector ${targetIndex + 1} of ${totalSectors})`,
      });
    }

    if (neighbors.East) {
      const { targetSector, targetIndex } = neighbors.East;
      const targetH = Math.max(80, Math.round(targetSector.lengthFeet || 1200));
      portals.push({
        id: `${sector.id}_east_portal`,
        direction: 'East',
        targetAreaId: resolveTargetAreaId(targetSector, targetIndex),
        targetSectorIndex: targetIndex,
        targetSectorName: targetSector.name,
        x1: width,
        y1: centerY - portalHalfH,
        x2: width,
        y2: centerY + portalHalfH,
        spawnX: 32,
        spawnY: Math.round(targetH * 0.5),
        label: `East Sector Gateway to ${targetSector.name} (Sector ${targetIndex + 1} of ${totalSectors})`,
      });
    }

    if (neighbors.West) {
      const { targetSector, targetIndex } = neighbors.West;
      const targetW = Math.max(80, Math.round(targetSector.widthFeet || 1200));
      const targetH = Math.max(80, Math.round(targetSector.lengthFeet || 1200));
      portals.push({
        id: `${sector.id}_west_portal`,
        direction: 'West',
        targetAreaId: resolveTargetAreaId(targetSector, targetIndex),
        targetSectorIndex: targetIndex,
        targetSectorName: targetSector.name,
        x1: 0,
        y1: centerY - portalHalfH,
        x2: 0,
        y2: centerY + portalHalfH,
        spawnX: Math.max(40, targetW - 36),
        spawnY: Math.round(targetH * 0.5),
        label: `West Sector Gateway to ${targetSector.name} (Sector ${targetIndex + 1} of ${totalSectors})`,
      });
    }

    // Graph-verify walkable path from Spawn -> Doorways -> Portal Goals via A*
    const nodes: ArenaGraphNode[] = [
      { id: 0, label: 'Spawn', x: centerX, y: 24, sectorIndex, walkable: true },
      ...doorways.map((d, i) => ({
        id: i + 1,
        label: d.label,
        x: Math.round((d.x1 + d.x2) * 0.5),
        y: Math.round((d.y1 + d.y2) * 0.5),
        sectorIndex,
        walkable: true,
      })),
    ];
    const portalStartIdx = nodes.length;
    if (portals.length > 0) {
      portals.forEach((p, i) => {
        nodes.push({
          id: portalStartIdx + i,
          label: p.label,
          x: Math.round((p.x1 + p.x2) * 0.5),
          y: Math.round((p.y1 + p.y2) * 0.5),
          sectorIndex,
          walkable: true,
        });
      });
    } else {
      nodes.push({
        id: portalStartIdx,
        label: 'Sector Core',
        x: centerX,
        y: Math.max(40, height - 24),
        sectorIndex,
        walkable: true,
      });
    }

    const edges: ArenaGraphEdge[] = [];
    const spineEnd = portalStartIdx > 1 ? portalStartIdx - 1 : 0;
    for (let i = 0; i < spineEnd; i++) {
      edges.push({
        from: nodes[i].id,
        to: nodes[i + 1].id,
        weight: GraphPathfindingEngine.heuristicDistance(nodes[i], nodes[i + 1]),
        bidirectional: true,
      });
    }
    const anchorIdx = doorways.length > 0 ? 1 : 0;
    for (let pIdx = portalStartIdx; pIdx < nodes.length; pIdx++) {
      edges.push({
        from: nodes[anchorIdx].id,
        to: nodes[pIdx].id,
        weight: GraphPathfindingEngine.heuristicDistance(nodes[anchorIdx], nodes[pIdx]),
        bidirectional: true,
      });
    }

    let pathReachableFromSpawnToExit = true;
    for (let pIdx = portalStartIdx; pIdx < nodes.length; pIdx++) {
      const pathProof = GraphPathfindingEngine.findShortestPath(nodes, edges, 0, nodes[pIdx].id);
      if (!pathProof.reachable) {
        pathReachableFromSpawnToExit = false;
        break;
      }
    }

    const result: ActiveSectorGeometry = {
      arena,
      sector,
      sectorIndex,
      totalSectors,
      gridCol,
      gridRow,
      interiorWalls,
      doorways,
      portals,
      pathReachableFromSpawnToExit,
    };

    if (fastKey) {
      if (this.geometryCache.size >= this.MAX_CACHE_ENTRIES) {
        const oldestKey = this.geometryCache.keys().next().value;
        if (oldestKey !== undefined) {
          this.geometryCache.delete(oldestKey);
        }
      }
      this.geometryCache.set(fastKey, result);
    }
    return result;
  }
}
