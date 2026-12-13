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
    const sector: SmartArenaSector = {
      id: arenaId * 3 + 1,
      name: template.name,
      placeId,
      templateId: template.id,
      category: template.category,
      movementMode: template.movementMode,
      renderStyle: template.renderStyle,
      widthFeet: template.dimensions.width,
      lengthFeet: template.dimensions.height,
      laneCount: template.dimensions.laneCount,
      laneWidthFeet: template.dimensions.laneWidthFeet,
      isOutdoor: template.isOutdoor,
      material: template.material,
      primarySurfaceId: template.primarySurfaceId,
      substrateSurfaceId: template.substrateSurfaceId,
      substrateCoupling: template.substrateCoupling,
      theme: template.themePhrase,
      gravity: Number((0.94 + prng() * 0.08).toFixed(2)),
      windSpeed: Math.floor(prng() * 8),
      surfaceType: template.surfaceType,
      longDescription: `${template.narrativeSeed} Measured footprint: ${template.dimensions.width}ft x ${template.dimensions.height}ft (${template.movementMode}) with RT60 ${template.acoustics.reverbDecaySec}s and ${template.acoustics.helmholtzHz}Hz resonance.`,
      acoustics: { ...template.acoustics },
      visuals: {
        ...template.visuals,
        scenery: [...template.visuals.scenery],
        isGeminiSky: Boolean(options?.isAIGenerated),
      },
    };

    const name = `${template.name}`;
    return {
      id: arenaId,
      name,
      predictableName: buildPredictableArenaName(arenaId, name),
      theme: template.themePhrase,
      templateId: template.id,
      category: template.category,
      isAIGenerated: Boolean(options?.isAIGenerated),
      generatedAt: new Date().toISOString(),
      sectors: [sector],
      hotspots: [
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
