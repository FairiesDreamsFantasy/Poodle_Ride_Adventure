/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '@/src/System/Engine/Core/Types';
import { SmartArenaRamDisk } from '@/src/System/AI/External/Gemini/Smart_Arenas/RamDisk';
import { SmartArenaSectorGeometryEngine } from '@/src/System/AI/External/Gemini/Smart_Arenas/SectorGeometryEngine';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place/General';
import { ArenaStyle, WorldLineupMetadata } from '@/src/World/General';
import {
  BspPartitionEngine,
  VoronoiAndNoiseEngine,
} from '@/src/System/AI/External/Gemini/Computer_Science';
import { ProceduralMathEngine } from '@/src/System/AI/External/Gemini/Paradigms';

export interface AIGeneratedLevelProps {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  state: GameState;
  time: number;
}

export const AI_GENERATED_WORLD_CONFIG: WorldLineupMetadata = {
  worldId: 'AI-Generated',
  worldNumber: 'AI',
  worldName: 'AI-Generated Smart Arenas',
  kind: 'ai-generated',
  totalLevels: 1,
  levels: [
    {
      worldNumber: 1,
      levelNumber: 1,
      id: 'AIGeneratedLevel',
      name: 'Smart Arena Sanctuary',
      arenaStyle: 'exploratory',
      entryArea: 'AIGeneratedLevel',
      description: 'Dynamic Gemini-synthesized or procedural Smart Arena entered via Selector House West Gate 2.',
      selectorGate: 'West_2',
    },
  ],
};

export function resolveActiveAIGeneratedArenaStyle(): ArenaStyle {
  const activeSector = SmartArenaRamDisk.getActiveArena()?.sectors?.[0];
  return activeSector?.movementMode === 'Path' ? 'path-based' : 'exploratory';
}

export function drawAIGeneratedLevel(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  const geom = SmartArenaSectorGeometryEngine.buildSectorGeometry(state.area);
  const activeArena = geom?.arena || SmartArenaRamDisk.getActiveArena();
  const activeSector = geom?.sector || activeArena?.sectors?.[0];
  const sectorIndex = geom?.sectorIndex ?? 0;
  const totalSectors = geom?.totalSectors ?? activeArena?.sectors?.length ?? 1;
  const resolvedDims = PlaceResolverGeneralEngine.getDimensions(state.area || 'AIGeneratedLevel');
  const worldWidth = activeSector?.widthFeet || resolvedDims.width || 1600;
  const worldHeight = activeSector?.lengthFeet || resolvedDims.height || 1200;
  const arenaSeed = (activeArena?.id ?? 1) * 97 + (activeSector?.id ?? 7);
  const renderStyle = activeSector?.renderStyle || 'Simulated_3-D';

  const scaleX = width / Math.max(1, worldWidth);
  const scaleY = height / Math.max(1, worldHeight);

  const skyColor = activeSector?.visuals?.skyColor || '#0F1C3F';
  const horizonColor = activeSector?.visuals?.horizonColor || '#3A86FF';

  // Dynamic Smart Arena Sky & Floor Gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, skyColor);
  bgGrad.addColorStop(1, horizonColor);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Mode 1: Procedural Pixelation Terrain Mosaic (pure Uint8Array grid math)
  if (renderStyle === 'Pixelated') {
    const cols = 16;
    const rows = 12;
    const grid = ProceduralMathEngine.generateQuantizedBiomeGrid(arenaSeed, cols, rows, worldWidth, worldHeight);
    const cellW = width / cols;
    const cellH = height / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const val = grid[r * cols + c];
        const shade = 0.08 + (val & 0x03) * 0.045;
        ctx.fillStyle = `rgba(255, 255, 255, ${shade.toFixed(3)})`;
        ctx.fillRect(c * cellW + 1, r * cellH + 1, Math.max(2, cellW - 2), Math.max(2, cellH - 2));
      }
    }
  } else {
    // Architectural grid scaled to authentic arena dimensions
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    const stepFeet = 100;
    for (let gx = 0; gx <= worldWidth; gx += stepFeet) {
      const px = gx * scaleX;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
    }
    for (let gy = 0; gy <= worldHeight; gy += stepFeet) {
      const py = gy * scaleY;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
    }
  }

  // Path-Based 3-lane track lines when active sector is a Path course
  if (activeSector?.movementMode === 'Path') {
    ctx.strokeStyle = 'rgba(255, 235, 130, 0.55)';
    ctx.lineWidth = 2;
    const lanes = activeSector.laneCount || 3;
    for (let l = 1; l < lanes; l++) {
      const lx = (width / lanes) * l;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, height);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  // BSP Chambers & Connected Corridors
  const bsp = BspPartitionEngine.generateWorldTopology(arenaSeed, worldWidth, worldHeight, 2);
  ctx.strokeStyle = 'rgba(255, 240, 190, 0.30)';
  ctx.lineWidth = 1.5;
  for (const room of bsp.rooms) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(room.x * scaleX, room.y * scaleY, room.width * scaleX, room.height * scaleY);
    ctx.strokeRect(room.x * scaleX, room.y * scaleY, room.width * scaleX, room.height * scaleY);
  }
  ctx.strokeStyle = 'rgba(130, 230, 255, 0.38)';
  ctx.lineWidth = 2;
  for (const corridor of bsp.corridors) {
    ctx.beginPath();
    ctx.moveTo(corridor.x1 * scaleX, corridor.y1 * scaleY);
    ctx.lineTo(corridor.x2 * scaleX, corridor.y2 * scaleY);
    ctx.stroke();
  }

  // Physical Interior Partition Walls & Open 90ft Doorways (Y=0 South at bottom, Y=worldHeight North at top on canvas if inverted, or direct scale)
  if (geom) {
    for (const wall of geom.interiorWalls) {
      const wx = wall.xMin * scaleX;
      const wy = wall.yMin * scaleY;
      const ww = Math.max(4, (wall.xMax - wall.xMin) * scaleX);
      const wh = Math.max(4, (wall.yMax - wall.yMin) * scaleY);
      ctx.fillStyle = 'rgba(220, 180, 110, 0.55)';
      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = '#FFE8A3';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(wx, wy, ww, wh);
    }

    // Open Doorway Archways
    for (const arch of geom.doorways) {
      ctx.strokeStyle = '#76FF03';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(arch.x1 * scaleX, arch.y1 * scaleY);
      ctx.lineTo(arch.x2 * scaleX, arch.y2 * scaleY);
      ctx.stroke();
    }

    // Sector-to-Sector Portal Gates (North, South, East, West)
    for (const portal of geom.portals) {
      if (portal.direction === 'North' || portal.direction === 'South') {
        ctx.fillStyle = portal.direction === 'North' ? '#00E5FF' : '#FFB74D';
        const px = portal.x1 * scaleX;
        const pw = Math.max(24, (portal.x2 - portal.x1) * scaleX);
        const py = portal.direction === 'North' ? height - 10 : 0;
        ctx.fillRect(px, py, pw, 10);
      } else {
        ctx.fillStyle = portal.direction === 'East' ? '#69F0AE' : '#FF80AB';
        const py = portal.y1 * scaleY;
        const ph = Math.max(24, (portal.y2 - portal.y1) * scaleY);
        const px = portal.direction === 'East' ? width - 10 : 0;
        ctx.fillRect(px, py, 10, ph);
      }
    }
  }

  // Simulated 3-D / 3-D Procedural Polygons
  if (renderStyle === 'Simulated_3-D' || renderStyle === '3-D' || renderStyle === 'Hybrid') {
    const polygons = ProceduralMathEngine.generateProceduralPolygons(arenaSeed, worldWidth, worldHeight, 5);
    ctx.strokeStyle = 'rgba(255, 215, 130, 0.48)';
    ctx.fillStyle = 'rgba(255, 215, 130, 0.10)';
    ctx.lineWidth = 1.5;
    for (const poly of polygons) {
      if (poly.length < 3) continue;
      ctx.beginPath();
      poly.forEach((pt, idx) => {
        const px = pt.x * scaleX;
        const py = pt.y * scaleY;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Voronoi Biome Sanctuary Focal Rings
  const voronoi = VoronoiAndNoiseEngine.generateVoronoiZones(arenaSeed, worldWidth, worldHeight, 4);
  for (const site of voronoi.sites) {
    ctx.strokeStyle = 'rgba(6, 214, 160, 0.35)';
    ctx.beginPath();
    ctx.arc(site.siteX * scaleX, site.siteY * scaleY, Math.max(8, 28 * Math.min(scaleX, scaleY)), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Pulsing Sanctuary Core Emblem
  const pulse = Math.sin(time * 0.003) * 8;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, Math.max(16, (72 + pulse) * Math.min(scaleX, scaleY)), 0, Math.PI * 2);
  ctx.fill();

  // Arena Hotspots
  const hotspots = activeArena?.hotspots || [];
  for (const spot of hotspots) {
    ctx.fillStyle = spot.type === 'ribbon_pickup' ? '#FFD166' : '#06D6A0';
    ctx.beginPath();
    ctx.arc(spot.x * scaleX, spot.y * scaleY, Math.max(5, 10 * Math.min(scaleX, scaleY)), 0, Math.PI * 2);
    ctx.fill();
  }

  const titleLabel = activeSector
    ? `${activeSector.name} (${activeSector.movementMode})`
    : 'SMART ARENA SANCTUARY';
  const dimLabel = `${worldWidth}ft × ${worldHeight}ft • ${activeSector?.surfaceType || 'Dynamic Floor'} • ${renderStyle}`;
  const gridCoordLabel = geom ? ` • Cell (${geom.gridCol},${geom.gridRow}) • ${geom.portals.length} Portals` : '';

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.max(13, Math.floor(20 * Math.min(scaleX, 1.2)))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(titleLabel, width / 2, height / 2 - 8);

  ctx.font = `${Math.max(11, Math.floor(14 * Math.min(scaleX, 1.1)))}px sans-serif`;
  ctx.fillText(dimLabel, width / 2, height / 2 + 18);
  ctx.fillText(
    `World 1, Level 1 • Sector ${sectorIndex + 1} of ${totalSectors}${gridCoordLabel} • ${bsp.rooms.length} BSP Chambers`,
    width / 2,
    height / 2 + 38
  );
}
