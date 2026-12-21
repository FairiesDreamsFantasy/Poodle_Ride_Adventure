/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Smart_Arenas/Offline.ts
 *
 * Deterministic Offline Procedural Template Arena Generator for Poodle Ride Adventure.
 * Built strictly from the Poodle Ride Adventure Arena/Template/ registry—with authentic
 * variable dimensions (eliminating hardcoded 2000x2000 rooms) and 64-bit floor substrates.
 */

import { SmartArenaConfig, SmartArenaSector } from './Types';
import { ArenaTemplateRegistry } from '../Arena/Template';
import { ArenaTemplateArchetype } from '../Arena/Template/Types';
import { buildPredictableArenaName } from './Naming';
import { MeaningfulNamerEngine, ProceduralMathEngine } from '../Paradigms';
import { BspPartitionEngine, SpatialQuadTree } from '../Computer_Science';

function makeSeededPrng(seed: number): () => number {
  let state = (seed * 10007 + 42) | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class SmartArenaOfflineGenerator {
  public static generateFromTemplate(
    arenaId: number,
    template: ArenaTemplateArchetype,
    options?: { placeId?: string; isAIGenerated?: boolean }
  ): SmartArenaConfig {
    const prng = makeSeededPrng(arenaId);
    const placeId = options?.placeId || 'AIGeneratedLevel';
    const titleInfo = MeaningfulNamerEngine.generateTitle(arenaId, template.name);
    const proceduralStyle = ProceduralMathEngine.resolveProceduralRenderStyle(arenaId, template.themePhrase);
    const renderStyle = ProceduralMathEngine.mapProceduralToTemplateRenderStyle(proceduralStyle);

    const bsp = BspPartitionEngine.generateWorldTopology(
      arenaId * 19 + 3,
      template.dimensions.width,
      template.dimensions.height,
      2
    );
    const quad = new SpatialQuadTree({
      x: 0,
      y: 0,
      width: template.dimensions.width,
      height: template.dimensions.height,
    });
    const hotspots = bsp.rooms.slice(0, 4).map((room, idx) => {
      const spot = {
        x: room.centerX,
        y: room.centerY,
        type: idx % 2 === 0 ? 'ribbon_pickup' : 'scenic_chime',
      };
      quad.insert({ id: `hs_${idx}`, x: spot.x, y: spot.y, radius: 18, kind: spot.type });
      return spot;
    });

    const buildSectorFromArchetype = (
      archetype: ArenaTemplateArchetype,
      idx: number,
      col: number,
      row: number
    ): SmartArenaSector => {
      const sPlaceId = idx === 0 ? placeId : `ai_gen_sector_${arenaId}_${idx + 1}`;
      const sTitle = MeaningfulNamerEngine.generateTitle(arenaId * 17 + idx + 1, archetype.name);
      const sProcStyle = ProceduralMathEngine.resolveProceduralRenderStyle(arenaId + idx * 13, archetype.themePhrase);
      const sRenderStyle = ProceduralMathEngine.mapProceduralToTemplateRenderStyle(sProcStyle);
      const sBsp = BspPartitionEngine.generateWorldTopology(
        arenaId * 19 + idx * 7 + 3,
        archetype.dimensions.width,
        archetype.dimensions.height,
        2
      );
      return {
        id: arenaId * 10 + idx + 1,
        name: idx === 0 ? titleInfo.fullName : sTitle.fullName,
        placeId: sPlaceId,
        templateId: archetype.id,
        category: archetype.category,
        movementMode: archetype.movementMode,
        configurationProfile: archetype.configurationProfile,
        realWorldInspiration: archetype.realWorldInspiration,
        gentleGlowColor: archetype.gentleGlowColor,
        hasSeriesOfPlants: archetype.hasSeriesOfPlants,
        hasFlowingRiverBelowPath: archetype.hasFlowingRiverBelowPath,
        hasLargeFlowers: archetype.hasLargeFlowers,
        hasMeaningfulCarvings: archetype.hasMeaningfulCarvings,
        isTunnelLike: archetype.isTunnelLike,
        renderStyle: idx === 0 ? renderStyle : sRenderStyle,
        widthFeet: archetype.dimensions.width,
        lengthFeet: archetype.dimensions.height,
        laneCount: archetype.dimensions.laneCount,
        laneWidthFeet: archetype.dimensions.laneWidthFeet,
        isOutdoor: archetype.isOutdoor,
        material: archetype.material,
        primarySurfaceId: archetype.primarySurfaceId,
        substrateSurfaceId: archetype.substrateSurfaceId,
        substrateCoupling: archetype.substrateCoupling,
        theme: `${archetype.themePhrase} — ${idx === 0 ? titleInfo.poeticSubtitle : sTitle.poeticSubtitle}`,
        gravity: Number((0.94 + prng() * 0.08).toFixed(2)),
        windSpeed: Math.floor(prng() * 8),
        surfaceType: archetype.surfaceType,
        longDescription: `${idx === 0 ? titleInfo.fullName : sTitle.fullName}: ${archetype.narrativeSeed} Measured footprint: ${archetype.dimensions.width}ft x ${archetype.dimensions.height}ft (${archetype.movementMode}, render style: ${idx === 0 ? renderStyle : sRenderStyle}, ${sBsp.rooms.length} BSP chambers) with RT60 ${archetype.acoustics.reverbDecaySec}s and ${archetype.acoustics.helmholtzHz}Hz resonance.`,
        gridPosition: { col, row },
        portals: {},
        acoustics: { ...archetype.acoustics },
        visuals: {
          ...archetype.visuals,
          scenery: [...archetype.visuals.scenery],
          isGeminiSky: Boolean(options?.isAIGenerated),
          gentleGlowColor: archetype.gentleGlowColor,
        },
      };
    };

    const eastTpl = ArenaTemplateRegistry.sampleArchetype(arenaId + 1);
    const northTpl = ArenaTemplateRegistry.sampleArchetype(arenaId + 2);
    const neTpl = ArenaTemplateRegistry.sampleArchetype(arenaId + 3);

    const sectors: SmartArenaSector[] = [
      buildSectorFromArchetype(template, 0, 0, 0),
      buildSectorFromArchetype(eastTpl, 1, 1, 0),
      buildSectorFromArchetype(northTpl, 2, 0, 1),
      buildSectorFromArchetype(neTpl, 3, 1, 1),
    ];

    // Reciprocal 2x2 planar links; Sector 0 (0,0) strictly keeps South closed
    sectors[0].portals = { East: sectors[1].placeId, North: sectors[2].placeId };
    sectors[1].portals = { West: sectors[0].placeId, North: sectors[3].placeId };
    sectors[2].portals = { South: sectors[0].placeId, East: sectors[3].placeId };
    sectors[3].portals = { West: sectors[2].placeId, South: sectors[1].placeId };

    const name = titleInfo.fullName;
    return {
      id: arenaId,
      name,
      predictableName: buildPredictableArenaName(arenaId, name),
      theme: titleInfo.poeticSubtitle,
      templateId: template.id,
      category: template.category,
      configurationProfile: template.configurationProfile,
      realWorldInspiration: template.realWorldInspiration,
      gentleGlowColor: template.gentleGlowColor,
      isAIGenerated: Boolean(options?.isAIGenerated),
      generatedAt: new Date().toISOString(),
      sectors,
      hotspots:
        hotspots.length > 0
          ? hotspots
          : [
              {
                x: Math.round(template.dimensions.width * 0.35),
                y: Math.round(template.dimensions.height * 0.45),
                type: 'ribbon_pickup',
              },
              {
                x: Math.round(template.dimensions.width * 0.65),
                y: Math.round(template.dimensions.height * 0.65),
                type: 'scenic_chime',
              },
            ],
    };
  }

  /**
   * Flagship Starter World 1: "The Great Garden"
   * Tomb Raider 2–inspired computer-science spatial discovery combining:
   * - Sector 1: Exploratory Botanical Garden with paths & ordered series of plants
   * - Sector 2: Connecting Bridge Path spanning a flowing constructed river below
   * - Sector 3: Connected Garden Sector filled with large softly glowing flowers
   * - Sector 4: Dual-Hybrid Aqueduct Conservatory leading to the Level 2 Gateway
   */
  public static buildTheGreatGardenArena(
    arenaId: number = 1,
    isAIGenerated: boolean = false
  ): SmartArenaConfig {
    const placeId = 'AIGeneratedLevel';
    const bsp = BspPartitionEngine.generateWorldTopology(arenaId * 29 + 11, 1920, 1540, 2);
    const sectors: SmartArenaSector[] = [
      {
        id: arenaId * 10 + 1,
        name: 'The Great Garden — Botanical Paths & Plant Series',
        placeId,
        templateId: 'real_world_the_great_garden',
        category: 'Inspirations',
        movementMode: 'Exploratory',
        configurationProfile: 'Dual-Hybrid',
        realWorldInspiration: 'Kew & Blue Mountains Terraced Botanical Sanctuaries',
        gentleGlowColor: '#A7F3D0',
        hasSeriesOfPlants: true,
        hasFlowingRiverBelowPath: false,
        hasLargeFlowers: false,
        renderStyle: 'Simulated_3-D',
        widthFeet: 1920,
        lengthFeet: 1540,
        isOutdoor: true,
        material: 'Grass',
        primarySurfaceId: 'grass',
        substrateSurfaceId: 'soil',
        substrateCoupling: 0.28,
        theme: 'Exploratory botanical garden with winding paths, series of plants, and a gentle glow',
        gravity: 32.17,
        windSpeed: 4,
        surfaceType: 'stone-edged botanical paths bordered by ordered series of plants',
        longDescription: `The Great Garden (Sector 1): An exploratory botanical sanctuary partitioned into ${bsp.rooms.length} Tomb Raider 2–inspired connected discovery chambers with winding paths, terraced series of plants, and a gentle emerald-gold glow leading East onto the Constructed River Bridge Path.`,
        gridPosition: { col: 0, row: 0 },
        portals: { East: `ai_gen_sector_${arenaId}_2`, North: `ai_gen_sector_${arenaId}_3` },
        acoustics: { reverbDecaySec: 0.52, helmholtzHz: 148, absorptionAlpha: 0.44, dopplerFactor: 0.99 },
        visuals: {
          fogDensity: 0.014,
          skyColor: '#134E4A',
          horizonColor: '#6EE7B7',
          scenery: ['series_of_botanical_plants', 'winding_garden_paths', 'gentle_glow_lanterns'],
          ambientLight: 0.92,
          isGeminiSky: isAIGenerated,
          gentleGlowColor: '#A7F3D0',
        },
      },
      {
        id: arenaId * 10 + 2,
        name: 'The Great Garden — Constructed River Bridge Path',
        placeId: `ai_gen_sector_${arenaId}_2`,
        templateId: 'real_world_the_great_garden',
        category: 'Inspirations',
        movementMode: 'Path',
        configurationProfile: 'Bridge-Connector',
        realWorldInspiration: 'Aqueduct & Terraced Botanical River Walkways',
        gentleGlowColor: '#7DD3FC',
        hasSeriesOfPlants: true,
        hasFlowingRiverBelowPath: true,
        hasLargeFlowers: false,
        renderStyle: 'Simulated_3-D',
        widthFeet: 160,
        lengthFeet: 1800,
        laneCount: 3,
        laneWidthFeet: 42,
        isOutdoor: true,
        material: 'Stone',
        primarySurfaceId: 'stone',
        substrateSurfaceId: 'water',
        substrateCoupling: 0.45,
        theme: 'Connecting garden bridge path spanning directly above a flowing constructed river',
        gravity: 32.17,
        windSpeed: 6,
        surfaceType: 'elevated dressed-stone garden bridge above a flowing constructed river',
        longDescription:
          'The Great Garden Bridge Path (Sector 2): A calibrated 3-lane connecting path uniting the plant courtyards with the Giant Blossom Sector while a clear flowing constructed river streams smoothly underneath the stone arches.',
        gridPosition: { col: 1, row: 0 },
        portals: { West: placeId, North: `ai_gen_sector_${arenaId}_4` },
        acoustics: { reverbDecaySec: 0.64, helmholtzHz: 126, absorptionAlpha: 0.36, dopplerFactor: 1.0 },
        visuals: {
          fogDensity: 0.013,
          skyColor: '#0F3D5E',
          horizonColor: '#38BDF8',
          scenery: ['flowing_constructed_river_below', 'stone_bridge_balustrade', 'gentle_aqua_glow'],
          ambientLight: 0.94,
          isGeminiSky: isAIGenerated,
          gentleGlowColor: '#7DD3FC',
        },
      },
      {
        id: arenaId * 10 + 3,
        name: 'The Great Garden — Giant Blossom Sanctuary',
        placeId: `ai_gen_sector_${arenaId}_3`,
        templateId: 'real_world_the_great_garden',
        category: 'Inspirations',
        movementMode: 'Exploratory',
        configurationProfile: 'Exploratory',
        realWorldInspiration: 'Monumental Tropical Conservatory Gardens',
        gentleGlowColor: '#F9A8D4',
        hasSeriesOfPlants: true,
        hasFlowingRiverBelowPath: false,
        hasLargeFlowers: true,
        renderStyle: 'Simulated_3-D',
        widthFeet: 1860,
        lengthFeet: 1580,
        isOutdoor: true,
        material: 'Grass',
        primarySurfaceId: 'grass',
        substrateSurfaceId: 'soil',
        substrateCoupling: 0.24,
        theme: 'Connected garden sector of monumental large flowers radiating a gentle glow',
        gravity: 32.17,
        windSpeed: 3,
        surfaceType: 'petal-dusted garden turf and stone sanctuary footpaths',
        longDescription:
          'The Great Garden Giant Blossom Sanctuary (Sector 3): The connected northern sector of the garden crowned with towering large flowers casting a gentle pastel glow across terraced discovery paths.',
        gridPosition: { col: 0, row: 1 },
        portals: { South: placeId, East: `ai_gen_sector_${arenaId}_4` },
        acoustics: { reverbDecaySec: 0.48, helmholtzHz: 162, absorptionAlpha: 0.49, dopplerFactor: 0.98 },
        visuals: {
          fogDensity: 0.015,
          skyColor: '#3B0764',
          horizonColor: '#F472B6',
          scenery: ['large_glowing_flowers', 'botanical_canopy', 'gentle_blossom_glow'],
          ambientLight: 0.91,
          isGeminiSky: isAIGenerated,
          gentleGlowColor: '#F9A8D4',
        },
      },
      {
        id: arenaId * 10 + 4,
        name: 'The Great Garden — River Terrace Conservatory',
        placeId: `ai_gen_sector_${arenaId}_4`,
        templateId: 'real_world_the_great_garden',
        category: 'Inspirations',
        movementMode: 'Hybrid',
        configurationProfile: 'Dual-Hybrid',
        realWorldInspiration: 'Terraced Aqueduct & Botanical Overlook',
        gentleGlowColor: '#A7F3D0',
        hasSeriesOfPlants: true,
        hasFlowingRiverBelowPath: true,
        hasLargeFlowers: true,
        renderStyle: 'Hybrid',
        widthFeet: 1780,
        lengthFeet: 1480,
        isOutdoor: true,
        material: 'Grass',
        primarySurfaceId: 'grass',
        substrateSurfaceId: 'stone',
        substrateCoupling: 0.35,
        theme: 'Dual exploratory and path conservatory uniting the flowing constructed river and giant flowers',
        gravity: 32.17,
        windSpeed: 4,
        surfaceType: 'stone promenade and botanical lawn over the aqueduct terrace',
        longDescription:
          'The Great Garden River Terrace Conservatory (Sector 4): A dual-configuration overlook uniting the flowing constructed river below and giant glowing flowers before the North Progression Gateway to Level 2.',
        gridPosition: { col: 1, row: 1 },
        portals: { West: `ai_gen_sector_${arenaId}_3`, South: `ai_gen_sector_${arenaId}_2` },
        acoustics: { reverbDecaySec: 0.58, helmholtzHz: 140, absorptionAlpha: 0.41, dopplerFactor: 0.99 },
        visuals: {
          fogDensity: 0.014,
          skyColor: '#065F46',
          horizonColor: '#6EE7B7',
          scenery: ['flowing_constructed_river_below', 'large_glowing_flowers', 'series_of_botanical_plants'],
          ambientLight: 0.95,
          isGeminiSky: isAIGenerated,
          gentleGlowColor: '#A7F3D0',
        },
      },
    ];

    const name = 'The Great Garden';
    return {
      id: arenaId,
      name,
      predictableName: buildPredictableArenaName(arenaId, name),
      theme: 'Exploratory botanical sanctuary with paths, series of plants, flowing constructed river bridge, and giant softly glowing flowers',
      templateId: 'real_world_the_great_garden',
      category: 'Inspirations',
      configurationProfile: 'Dual-Hybrid',
      realWorldInspiration: 'Kew & Blue Mountains Terraced Botanical Sanctuaries',
      gentleGlowColor: '#A7F3D0',
      isAIGenerated,
      generatedAt: new Date().toISOString(),
      sectors,
      hotspots: bsp.rooms.slice(0, 4).map((room, idx) => ({
        x: room.centerX,
        y: room.centerY,
        type: idx % 2 === 0 ? 'ribbon_pickup' : 'scenic_chime',
      })),
    };
  }

  /**
   * Flagship Starter World 2: "Rasta-Cave"
   * Path-based tunnel-like cavern with meaningful wall carvings and lights with a gentle glow.
   */
  public static buildRastaCaveArena(
    arenaId: number = 2,
    isAIGenerated: boolean = false
  ): SmartArenaConfig {
    const placeId = 'AIGeneratedLevel';
    const makeCaveSector = (
      idx: number,
      title: string,
      col: number,
      row: number,
      portals: SmartArenaSector['portals'],
      glowHex: string,
      horizonHex: string
    ): SmartArenaSector => ({
      id: arenaId * 10 + idx + 1,
      name: title,
      placeId: idx === 0 ? placeId : `ai_gen_sector_${arenaId}_${idx + 1}`,
      templateId: 'real_world_rasta_cave',
      category: 'Inspirations',
      movementMode: 'Path',
      configurationProfile: 'Tunnel-Path',
      realWorldInspiration: 'Jamaican Cockpit Country Limestone Caverns',
      gentleGlowColor: glowHex,
      hasMeaningfulCarvings: true,
      isTunnelLike: true,
      renderStyle: 'Simulated_3-D',
      widthFeet: 140,
      lengthFeet: 2100 + idx * 140,
      laneCount: 3,
      laneWidthFeet: 38,
      isOutdoor: false,
      material: 'Stone',
      primarySurfaceId: 'stone',
      substrateSurfaceId: 'bedrock',
      substrateCoupling: 0.72,
      theme: 'Path-based limestone cave with meaningful carvings, a tunnel-like feel, and lights with a gentle glow',
      gravity: 32.17,
      windSpeed: 1,
      surfaceType: 'smooth carved limestone tunnel floor over solid bedrock',
      longDescription: `${title}: A path-based cavern tunnel lined with meaningful ancestral stone carvings and recessed crystal lanterns casting a gentle warm glow.`,
      gridPosition: { col, row },
      portals,
      acoustics: { reverbDecaySec: 1.48, helmholtzHz: 78, absorptionAlpha: 0.26, dopplerFactor: 1.02 },
      visuals: {
        fogDensity: 0.022,
        skyColor: '#1C1917',
        horizonColor: horizonHex,
        scenery: ['meaningful_cave_carvings', 'tunnel_vault_arches', 'gentle_glow_lanterns'],
        ambientLight: 0.74,
        isGeminiSky: isAIGenerated,
        gentleGlowColor: glowHex,
      },
    });

    const sectors: SmartArenaSector[] = [
      makeCaveSector(0, 'Rasta-Cave — Ancestral Carving Tunnel', 0, 0, { East: `ai_gen_sector_${arenaId}_2`, North: `ai_gen_sector_${arenaId}_3` }, '#FDE68A', '#78350F'),
      makeCaveSector(1, 'Rasta-Cave — Emerald Lantern Gallery', 1, 0, { West: placeId, North: `ai_gen_sector_${arenaId}_4` }, '#6EE7B7', '#065F46'),
      makeCaveSector(2, 'Rasta-Cave — Zion Acoustic Passage', 0, 1, { South: placeId, East: `ai_gen_sector_${arenaId}_4` }, '#FCD34D', '#92400E'),
      makeCaveSector(3, 'Rasta-Cave — Gentle Glow Sanctuary Arch', 1, 1, { West: `ai_gen_sector_${arenaId}_3`, South: `ai_gen_sector_${arenaId}_2` }, '#A7F3D0', '#14532D'),
    ];

    const name = 'Rasta-Cave';
    return {
      id: arenaId,
      name,
      predictableName: buildPredictableArenaName(arenaId, name),
      theme: 'Path-based cave with meaningful carvings, tunnel-like acoustics, and lights with a gentle glow',
      templateId: 'real_world_rasta_cave',
      category: 'Inspirations',
      configurationProfile: 'Tunnel-Path',
      realWorldInspiration: 'Jamaican Cockpit Country Limestone Caverns',
      gentleGlowColor: '#FDE68A',
      isAIGenerated,
      generatedAt: new Date().toISOString(),
      sectors,
      hotspots: [
        { x: 70, y: 620, type: 'scenic_chime' },
        { x: 70, y: 1420, type: 'ribbon_pickup' },
      ],
    };
  }

  public static generateOfflineProceduralArena(
    id: number,
    options?: { category?: string; templateId?: string }
  ): SmartArenaConfig {
    if (!options?.category && !options?.templateId) {
      if (id === 1) {
        return this.buildTheGreatGardenArena(1, false);
      }
      if (id === 2) {
        return this.buildRastaCaveArena(2, false);
      }
    }

    const chosen =
      (options?.templateId && ArenaTemplateRegistry.getById(options.templateId)) ||
      (options?.category && ArenaTemplateRegistry.getByCategory(options.category)[0]) ||
      ArenaTemplateRegistry.sampleArchetype(id);

    if (chosen.id === 'real_world_the_great_garden') {
      return this.buildTheGreatGardenArena(id, false);
    }
    if (chosen.id === 'real_world_rasta_cave') {
      return this.buildRastaCaveArena(id, false);
    }

    return this.generateFromTemplate(id, chosen, {
      placeId: 'AIGeneratedLevel',
      isAIGenerated: false,
    });
  }
}
