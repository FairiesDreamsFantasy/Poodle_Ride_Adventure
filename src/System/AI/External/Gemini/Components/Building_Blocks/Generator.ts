/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Building_Blocks/Generator.ts
 *
 * Pre-generates multi-sector AI worlds ahead of time combining exploratory,
 * path-based, and hybrid building blocks.
 */

import { BuildingBlockDefinition, PreGeneratedWorldManifest } from './Types';
import { GeminiBuildingBlockRegistry } from './Registry';
import { SmartArenaConfig, SmartArenaSector } from '../../Smart_Arenas/Types';
import { buildPredictableArenaName } from '../../Smart_Arenas/Naming';
import {
  ArenaGraphEdge,
  ArenaGraphNode,
  BspPartitionEngine,
  GraphPathfindingEngine,
  VoronoiAndNoiseEngine,
} from '../../Computer_Science';
import { MeaningfulNamerEngine, ProceduralMathEngine } from '../../Paradigms';

export class GeminiBuildingBlockWorldGenerator {
  public static preGenerateWorld(worldNumber: number, seedName?: string): PreGeneratedWorldManifest {
    const allBlocks = GeminiBuildingBlockRegistry.getAll();
    const exploratory = allBlocks.filter((b) => b.category === 'Exploratory');
    const pathBased = allBlocks.filter((b) => b.category === 'PathBased');
    const hybrid = allBlocks.filter((b) => b.category === 'Hybrid');

    const titleSpec = MeaningfulNamerEngine.generateTitle(worldNumber * 131 + 7, seedName);
    const customWidth = 1640 + ((worldNumber * 173) % 620);
    const customLength = 1360 + ((worldNumber * 211) % 580);
    const bsp = BspPartitionEngine.generateWorldTopology(worldNumber * 97 + 13, customWidth, customLength, 2);
    const voronoi = VoronoiAndNoiseEngine.generateVoronoiZones(worldNumber * 53 + 19, customWidth, customLength, 4);

    const bspHotspots = bsp.rooms.slice(0, 4).map((room, rIdx) => ({
      x: room.centerX,
      y: room.centerY,
      type: rIdx % 2 === 0 ? 'ribbon_pickup' : 'scenic_chime',
    }));

    const selectedBlocks: BuildingBlockDefinition[] = [
      exploratory[worldNumber % exploratory.length] || allBlocks[0],
      pathBased[worldNumber % pathBased.length] || allBlocks[1],
      hybrid[worldNumber % hybrid.length] || allBlocks[2],
      {
        id: `hybrid_custom_${worldNumber}`,
        name: titleSpec.fullName,
        category: 'Hybrid',
        widthFeet: customWidth,
        lengthFeet: customLength,
        material: 'Hardwood',
        isOutdoor: false,
        surfaceType: `Polished Oak Parquet & ${voronoi.sites[0]?.biomeTag || 'Meadow Atrium'}`,
        primarySurfaceId: 'hardwood',
        substrateSurfaceId: 'concrete',
        substrateCoupling: 0.62,
        theme: `${titleSpec.poeticSubtitle} (${voronoi.sites.map((s) => s.biomeTag).slice(0, 2).join(', ')})`,
        reverbDecaySec: 0.9,
        helmholtzHz: 85,
        scenery: ['Acoustic Pillars', 'Warm Lighting', 'Poodle Galleries', ...voronoi.sites.slice(0, 2).map((s) => s.biomeTag)],
        hotspots: bspHotspots.length > 0 ? bspHotspots : [{ x: Math.round(customWidth / 2), y: Math.round(customLength / 2), type: 'ribbon_pickup' }],
        longDescription: `${titleSpec.fullName}: BSP-partitioned into ${bsp.rooms.length} connected chambers across ${customWidth}ft × ${customLength}ft with Voronoi acoustic zoning.`,
      },
    ];

    // Arrange sectors on a deterministic 2D planar lattice (columns x rows) so worlds form real rooms rather than 1D chains
    const gridCols = Math.max(1, Math.ceil(Math.sqrt(selectedBlocks.length)));
    const maxBlockW = Math.max(...selectedBlocks.map((b) => b.widthFeet));
    const maxBlockL = Math.max(...selectedBlocks.map((b) => b.lengthFeet));
    const graphNodes: ArenaGraphNode[] = selectedBlocks.map((block, idx) => {
      const col = idx % gridCols;
      const row = Math.floor(idx / gridCols);
      return {
        id: idx,
        label: block.name,
        x: Math.round(col * maxBlockW + block.widthFeet * 0.5),
        y: Math.round(row * maxBlockL + block.lengthFeet * 0.5),
        sectorIndex: idx,
        walkable: true,
      };
    });
    const graphEdges: ArenaGraphEdge[] = [];
    for (let i = 0; i < graphNodes.length; i++) {
      const col = i % gridCols;
      const row = Math.floor(i / gridCols);
      if (col + 1 < gridCols && i + 1 < graphNodes.length) {
        graphEdges.push({
          from: i,
          to: i + 1,
          weight: GraphPathfindingEngine.heuristicDistance(graphNodes[i], graphNodes[i + 1]),
          bidirectional: true,
        });
      }
      if (i + gridCols < graphNodes.length) {
        graphEdges.push({
          from: i,
          to: i + gridCols,
          weight: GraphPathfindingEngine.heuristicDistance(graphNodes[i], graphNodes[i + gridCols]),
          bidirectional: true,
        });
      }
      if (row >= 0 && col === 0 && i === 0) {
        // Origin (0,0) anchors the 2D lattice with East/North links only; South stays enclosed.
      }
    }
    const connectivity = GraphPathfindingEngine.proveConnectivity(graphNodes, graphEdges);
    if (!connectivity.isSingleConnectedWorld && graphNodes.length > 1) {
      graphEdges.push({ from: 0, to: graphNodes.length - 1, weight: 500, bidirectional: true });
    }

    const totalRows = Math.max(1, Math.ceil(selectedBlocks.length / gridCols));
    const totalFootprintWidth = maxBlockW * gridCols;
    const totalFootprintLength = maxBlockL * totalRows;

    return {
      worldNumber,
      worldName: `World ${worldNumber} — ${titleSpec.fullName}`,
      blocks: selectedBlocks,
      totalFootprintWidth,
      totalFootprintLength,
      generatedAt: new Date().toISOString(),
    };
  }

  public static manifestToSmartArena(manifest: PreGeneratedWorldManifest, arenaId: number): SmartArenaConfig {
    const primaryBlock = manifest.blocks[0];
    const gridCols = Math.max(1, Math.ceil(Math.sqrt(manifest.blocks.length)));

    const sectors: SmartArenaSector[] = manifest.blocks.map((block, idx) => {
      const proceduralStyle = ProceduralMathEngine.resolveProceduralRenderStyle(arenaId * 31 + idx, block.theme);
      const renderStyle = ProceduralMathEngine.mapProceduralToTemplateRenderStyle(proceduralStyle);
      const col = idx % gridCols;
      const row = Math.floor(idx / gridCols);

      return {
        id: arenaId * 10 + idx + 1,
        name: block.name,
        placeId: idx === 0 ? 'AIGeneratedLevel' : `ai_gen_sector_${arenaId}_${idx + 1}`,
        templateId: block.id,
        category: block.category,
        movementMode: block.category === 'PathBased' ? 'Path' : block.category === 'Hybrid' ? 'Hybrid' : 'Exploratory',
        renderStyle,
        widthFeet: block.widthFeet,
        lengthFeet: block.lengthFeet,
        laneCount: block.category === 'PathBased' ? 3 : 0,
        laneWidthFeet: block.category === 'PathBased' ? 5 : 0,
        isOutdoor: block.isOutdoor,
        material: block.material,
        primarySurfaceId: block.primarySurfaceId,
        substrateSurfaceId: block.substrateSurfaceId,
        substrateCoupling: block.substrateCoupling,
        theme: block.theme,
        gravity: 32.17,
        windSpeed: block.isOutdoor ? 5 : 0,
        surfaceType: block.surfaceType,
        longDescription: block.longDescription,
        gridPosition: { col, row },
        portals: {},
        acoustics: {
          reverbDecaySec: block.reverbDecaySec,
          helmholtzHz: block.helmholtzHz,
          absorptionAlpha: block.isOutdoor ? 0.7 : 0.4,
          dopplerFactor: 1.0,
        },
        visuals: {
          fogDensity: 0.01,
          skyColor: '#0F1C3F',
          horizonColor: '#3A86FF',
          scenery: [...block.scenery],
          ambientLight: 0.9,
          isGeminiSky: true,
        },
      };
    });

    // Wire reciprocal North/South and East/West portals across adjacent 2D planar lattice cells
    const coordLookup = new Map<string, SmartArenaSector>();
    for (const s of sectors) {
      if (s.gridPosition) {
        coordLookup.set(`${s.gridPosition.col},${s.gridPosition.row}`, s);
      }
    }
    for (let idx = 0; idx < sectors.length; idx++) {
      const s = sectors[idx];
      if (!s.gridPosition) continue;
      const { col, row } = s.gridPosition;
      const eastNeighbor = coordLookup.get(`${col + 1},${row}`);
      const westNeighbor = coordLookup.get(`${col - 1},${row}`);
      const northNeighbor = coordLookup.get(`${col},${row + 1}`);
      const southNeighbor = idx === 0 ? undefined : coordLookup.get(`${col},${row - 1}`);

      s.portals = {
        ...(northNeighbor ? { North: northNeighbor.placeId } : {}),
        ...(southNeighbor ? { South: southNeighbor.placeId } : {}),
        ...(eastNeighbor ? { East: eastNeighbor.placeId } : {}),
        ...(westNeighbor ? { West: westNeighbor.placeId } : {}),
      };
    }

    const name = manifest.worldName;
    return {
      id: arenaId,
      name,
      predictableName: buildPredictableArenaName(arenaId, name),
      theme: primaryBlock.theme,
      templateId: primaryBlock.id,
      category: 'Hybrid',
      isAIGenerated: true,
      generatedAt: manifest.generatedAt,
      sectors,
      hotspots: manifest.blocks.flatMap((b) => b.hotspots),
    };
  }
}
