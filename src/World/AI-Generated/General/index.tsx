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

    // Sector-to-Sector Portal Gates (North, South, East, West) & Next-Level Progression Gateway
    for (const portal of geom.portals) {
      if (portal.direction === 'North' || portal.direction === 'South') {
        ctx.fillStyle = portal.isNextLevelGateway
          ? '#FDE047'
          : portal.direction === 'North'
          ? '#00E5FF'
          : '#FFB74D';
        const px = portal.x1 * scaleX;
        const pw = Math.max(24, (portal.x2 - portal.x1) * scaleX);
        const py = portal.direction === 'North' ? height - 12 : 0;
        ctx.fillRect(px, py, pw, portal.isNextLevelGateway ? 12 : 10);
      } else {
        ctx.fillStyle = portal.direction === 'East' ? '#69F0AE' : '#FF80AB';
        const py = portal.y1 * scaleY;
        const ph = Math.max(24, (portal.y2 - portal.y1) * scaleY);
        const px = portal.direction === 'East' ? width - 10 : 0;
        ctx.fillRect(px, py, 10, ph);
      }
    }
  }

  const glowHex =
    activeSector?.gentleGlowColor ||
    activeSector?.visuals?.gentleGlowColor ||
    activeArena?.gentleGlowColor ||
    '#A7F3D0';

  // Flowing Constructed River beneath the connecting garden bridge path (The Great Garden & Bridge-Connectors)
  if (activeSector?.hasFlowingRiverBelowPath) {
    const riverGrad = ctx.createLinearGradient(0, height * 0.25, width, height * 0.75);
    riverGrad.addColorStop(0, 'rgba(2, 132, 199, 0.42)');
    riverGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.55)');
    riverGrad.addColorStop(1, 'rgba(14, 165, 233, 0.42)');
    ctx.fillStyle = riverGrad;
    ctx.fillRect(0, height * 0.32, width, height * 0.36);

    ctx.strokeStyle = 'rgba(224, 242, 254, 0.6)';
    ctx.lineWidth = 2;
    const flowPhase = time * 0.004;
    for (let r = 0; r < 6; r++) {
      const ry = height * 0.36 + r * (height * 0.055);
      ctx.beginPath();
      for (let x = 0; x <= width; x += 28) {
        const wy = ry + Math.sin(x * 0.04 + flowPhase + r) * 3.5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Elevated connecting bridge deck spanning above the flowing constructed river
    const deckW = Math.max(width * 0.36, 90);
    const deckX = (width - deckW) * 0.5;
    ctx.fillStyle = 'rgba(214, 211, 209, 0.32)';
    ctx.fillRect(deckX, 0, deckW, height);
    ctx.strokeStyle = `${glowHex}AA`;
    ctx.lineWidth = 2;
    ctx.strokeRect(deckX, 0, deckW, height);
  }

  // Ordered Series of Plants along Exploratory Garden Paths
  if (activeSector?.hasSeriesOfPlants) {
    for (let i = 0; i < 10; i++) {
      const py = ((i + 0.5) / 10) * height;
      for (const px of [width * 0.14, width * 0.86]) {
        ctx.fillStyle = 'rgba(52, 211, 153, 0.48)';
        ctx.beginPath();
        ctx.arc(px, py, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `${glowHex}AA`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  }

  // Large Softly Glowing Flowers (The Great Garden connected flower sector)
  if (activeSector?.hasLargeFlowers) {
    const glowPulse = 0.85 + Math.sin(time * 0.0025) * 0.15;
    const flowerPositions = [
      { x: width * 0.24, y: height * 0.26, r: 28 },
      { x: width * 0.76, y: height * 0.28, r: 30 },
      { x: width * 0.22, y: height * 0.74, r: 32 },
      { x: width * 0.78, y: height * 0.72, r: 28 },
    ];
    for (const fl of flowerPositions) {
      const halo = ctx.createRadialGradient(fl.x, fl.y, 4, fl.x, fl.y, fl.r * 1.9 * glowPulse);
      halo.addColorStop(0, `${glowHex}88`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, fl.r * 1.9 * glowPulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(249, 168, 212, 0.65)';
      for (let p = 0; p < 6; p++) {
        const ang = (p * Math.PI * 2) / 6 + time * 0.0002;
        ctx.beginPath();
        ctx.arc(fl.x + Math.cos(ang) * (fl.r * 0.45), fl.y + Math.sin(ang) * (fl.r * 0.45), fl.r * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, fl.r * 0.24, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Rasta-Cave Tunnel Framing, Meaningful Carvings & Gentle Glow Lights
  if (activeSector?.isTunnelLike || activeSector?.hasMeaningfulCarvings) {
    const flankW = Math.max(22, width * 0.12);
    ctx.fillStyle = 'rgba(12, 10, 9, 0.62)';
    ctx.fillRect(0, 0, flankW, height);
    ctx.fillRect(width - flankW, 0, flankW, height);

    const lampPulse = 0.8 + Math.sin(time * 0.003) * 0.2;
    for (let i = 0; i < 6; i++) {
      const cy = ((i + 0.5) / 6) * height;
      for (const cx of [flankW * 0.55, width - flankW * 0.55]) {
        // Gentle glow cave light
        const lamp = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34 * lampPulse);
        lamp.addColorStop(0, `${glowHex}BB`);
        lamp.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = lamp;
        ctx.beginPath();
        ctx.arc(cx, cy, 34 * lampPulse, 0, Math.PI * 2);
        ctx.fill();

        // Meaningful geometric wall carving relief
        ctx.strokeStyle = `${glowHex}AA`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 10);
        ctx.lineTo(cx + 9, cy);
        ctx.lineTo(cx, cy + 10);
        ctx.lineTo(cx - 9, cy);
        ctx.closePath();
        ctx.stroke();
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

  // Pulsing Sanctuary Core Emblem with Gentle Glow
  const pulse = Math.sin(time * 0.003) * 8;
  ctx.fillStyle = `${glowHex}36`;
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

  const levelNum = activeArena?.id ?? 1;
  const configLabel = activeSector?.configurationProfile || activeSector?.movementMode || 'Hybrid';
  const titleLabel = activeSector
    ? `${activeSector.name} (${configLabel})`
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
    `AI-Generated Level ${levelNum} • Sector ${sectorIndex + 1} of ${totalSectors}${gridCoordLabel} • ${bsp.rooms.length} BSP Chambers`,
    width / 2,
    height / 2 + 38
  );
}
