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

  public static generateOfflineProceduralArena(
    id: number,
    options?: { category?: string; templateId?: string }
  ): SmartArenaConfig {
    const chosen =
      (options?.templateId && ArenaTemplateRegistry.getById(options.templateId)) ||
      (options?.category && ArenaTemplateRegistry.getByCategory(options.category)[0]) ||
      ArenaTemplateRegistry.sampleArchetype(id);

    return this.generateFromTemplate(id, chosen, {
      placeId: 'AIGeneratedLevel',
      isAIGenerated: false,
    });
  }
}
