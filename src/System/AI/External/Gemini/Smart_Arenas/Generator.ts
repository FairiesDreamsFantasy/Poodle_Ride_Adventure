/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Smart_Arenas/Generator.ts
 *
 * Orchestrates Smart Arena generation, runtime Place/Surface registration,
 * RAM-disk caching, and server-side Gemini synthesis with Zion safety filtering.
 */

import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place/General';
import { SurfaceResolverEngine } from '@/src/System/Engine/Resolver/Surface';
import {
  ArenaTemplateRegistry,
  REAL_WORLD_INSPIRATION_PROMPT_POLICY,
  REAL_WORLD_PLACES_INSPIRATION_TEMPLATES,
  assertAllowedRealWorldInspiration,
} from '../Arena/Template';
import { AISafetyFilter } from '../Safety';
import { GEMINI_MODELS } from '../Models';
import { GEMINI_CLIENT_DEFAULTS } from '../Defaults';
import {
  ArenaGenerationMeta,
  SmartArenaConfig,
  StoredArenaSummary,
} from './Types';
import { SmartArenaOfflineGenerator } from './Offline';
import { SmartArenaRamDisk } from './RamDisk';
import { GeminiLocalArenaStore } from './LocalArenaStoreBridge';
import { buildPredictableArenaName } from './Naming';
import { GeminiBuildingBlockWorldGenerator, GeminiBuildingBlockValidator } from '../Components/Building_Blocks';
import { MeaningfulNamerEngine, MemoryGuardEngine, ProceduralMathEngine } from '../Paradigms';
import {
  GeminiCodeLearningCache,
  PolyglotWasmKernel,
  RustSafeMath,
} from '../Computer_Science';

export class SmartArenaAIgenerator {
  public static activateArenaForGameplay(
    arena: SmartArenaConfig,
    targetAreaId: string = 'AIGeneratedLevel'
  ): SmartArenaConfig {
    MemoryGuardEngine.enforceSafety();
    SmartArenaRamDisk.put(arena);
    arena.sectors.forEach((sector, idx) => {
      const regId = idx === 0 ? targetAreaId : (sector.placeId || `ai_gen_sector_${arena.id}_${idx + 1}`);
      PlaceResolverGeneralEngine.registerDynamicPlace({
        id: regId,
        name: sector.name,
        width: sector.widthFeet,
        height: sector.lengthFeet,
        material: sector.material,
        isOutdoor: sector.isOutdoor,
      });

      SurfaceResolverEngine.registerDynamicArenaSurface(regId, {
        areaId: regId,
        primarySurfaceId: sector.primarySurfaceId,
        substrateSurfaceId: sector.substrateSurfaceId,
        substrateCoupling: sector.substrateCoupling,
        isOutdoor: sector.isOutdoor,
      });
    });
    return arena;
  }

  public static ensureActiveArena(
    defaultArenaId: number = 1,
    options?: { category?: string; templateId?: string; forceLevelSwitch?: boolean }
  ): SmartArenaConfig {
    if (!options?.forceLevelSwitch) {
      const existing = SmartArenaRamDisk.getActiveArena();
      if (existing) {
        return this.activateArenaForGameplay(existing);
      }
    }
    const ramMatch = SmartArenaRamDisk.get(defaultArenaId);
    if (ramMatch) {
      return this.activateArenaForGameplay(ramMatch);
    }
    const procedural = SmartArenaOfflineGenerator.generateOfflineProceduralArena(defaultArenaId, options);
    return this.activateArenaForGameplay(procedural);
  }

  public static listAllAvailableArenas(): StoredArenaSummary[] {
    const combined: StoredArenaSummary[] = [];
    const seen = new Set<string>();
    for (const item of SmartArenaRamDisk.listSummaries()) {
      const key = item.predictableName.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(item);
      }
    }
    for (const item of GeminiLocalArenaStore.listSavedArenas()) {
      const key = item.predictableName.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(item);
      }
    }
    return combined;
  }

  public static getComputerScienceReport() {
    return {
      memoryAudit: MemoryGuardEngine.runPolyglotMemoryAudit(),
      polyglotDiagnostic: PolyglotWasmKernel.runSelfDiagnostic(),
      learnedPatternCount: GeminiCodeLearningCache.loadPatterns().length,
    };
  }

  public static async generateArena(
    arenaId: number,
    options?: {
      category?: string;
      templateId?: string;
      customThemePrompt?: string;
      forceRegenerate?: boolean;
      saveLocal?: boolean;
      onProgress?: (percent: number, status: string, meta?: ArenaGenerationMeta) => void;
    }
  ): Promise<SmartArenaConfig> {
    const startedAt = Date.now();
    const model = GEMINI_MODELS.BASIC_TEXT;
    void PolyglotWasmKernel.warmWasmMicroKernel();

    if (!options?.forceRegenerate) {
      const ramHit = SmartArenaRamDisk.get(arenaId);
      if (ramHit) {
        this.activateArenaForGameplay(ramHit);
        options?.onProgress?.(100, `Loaded ${ramHit.predictableName} from Volatile RAM Disk`);
        return ramHit;
      }
    }

    const starterRealWorldTemplate =
      arenaId === 1
        ? REAL_WORLD_PLACES_INSPIRATION_TEMPLATES[0]
        : arenaId === 2
        ? REAL_WORLD_PLACES_INSPIRATION_TEMPLATES[1]
        : REAL_WORLD_PLACES_INSPIRATION_TEMPLATES[(arenaId - 1) % REAL_WORLD_PLACES_INSPIRATION_TEMPLATES.length];

    const baseTemplate =
      (options?.templateId && ArenaTemplateRegistry.getById(options.templateId)) ||
      (options?.category && ArenaTemplateRegistry.getByCategory(options.category)[0]) ||
      starterRealWorldTemplate ||
      ArenaTemplateRegistry.sampleArchetype(arenaId);

    const promptText = options?.customThemePrompt?.trim() || baseTemplate.themePhrase;
    const preCheck = AISafetyFilter.evaluate(promptText);
    if (!preCheck.safe) {
      throw new Error(preCheck.reason || `Zion Safeguard blocked arena prompt (${preCheck.category}).`);
    }
    assertAllowedRealWorldInspiration(promptText);

    const learnedContext = GeminiCodeLearningCache.buildLearnedContext(promptText);

    options?.onProgress?.(25, 'Synthesizing Real-World-Inspired Poodle Arena via Gemini...', {
      phase: 'connecting',
      elapsedMs: Date.now() - startedAt,
      charsReceived: 0,
      activeModel: model,
      attempt: 1,
      maxAttempts: 1,
    });

    const userKey =
      (typeof localStorage !== 'undefined' &&
        (localStorage.getItem('GEMINI_API_KEY') || localStorage.getItem('GEMINI_API_KEY_OVERRIDE'))) ||
      '';

    const systemInstruction =
      `You are an artistic world designer for Poodle Ride Adventure (family-friendly game). Strictly zero sex, erotica, pornography, or fetishism. ${REAL_WORLD_INSPIRATION_PROMPT_POLICY} Respond ONLY with valid JSON containing keys: name (poetic architectural sanctuary name, never generic "AI-Generated Arena"), theme, realWorldInspiration (meaningful real place outside Iran, Russia, North Korea, and Saudi Arabia), configurationProfile (one of Path, Exploratory, Dual-Hybrid, Tunnel-Path, Bridge-Connector, Terraced-Sanctuary), renderStyle (one of Simulated_3-D, 2-D, 3-D, Pixelated, Hybrid), widthFeet (between 120 and 3200, never 2000x2000), lengthFeet (between 800 and 3600), skyColor (hex), horizonColor (hex), gentleGlowColor (hex), scenery (array of 3-5 wholesome strings), longDescription (2 kid-safe architectural/acoustic sentences).`;

    const res = await fetch(GEMINI_CLIENT_DEFAULTS.generateEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userKey ? { 'x-gemini-user-key': userKey } : {}),
      },
      body: JSON.stringify({
        model,
        prompt: `Create Level ${arenaId} fantasy arena inspired by "${baseTemplate.name}" (${baseTemplate.realWorldInspiration || baseTemplate.category}, configuration: ${baseTemplate.configurationProfile || baseTemplate.movementMode}, surface: ${baseTemplate.surfaceType}). Direction: ${promptText}. ${learnedContext.summaryInstruction}`,
        systemInstruction,
        responseMimeType: 'application/json',
        thinkingLevel: 'LOW',
      }),
    });

    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = payload?.error || `Gemini API request failed (${res.status})`;
      options?.onProgress?.(0, errMsg, {
        phase: 'error',
        elapsedMs: Date.now() - startedAt,
        charsReceived: 0,
        activeModel: model,
        attempt: 1,
        maxAttempts: 1,
        detail: errMsg,
      });
      throw new Error(errMsg);
    }

    const rawText = typeof payload?.text === 'string' ? payload.text : '';
    const postCheck = AISafetyFilter.validateOutput(rawText, 'SMART_ARENAS_GENERATION');
    if (postCheck.violationDetected) {
      throw new Error(postCheck.reasons.join(' '));
    }
    assertAllowedRealWorldInspiration(rawText);

    let parsed: Record<string, any> = {};
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error('Gemini returned malformed JSON for Smart Arena blueprint.');
    }

    const seedTitle = typeof parsed.name === 'string' && MeaningfulNamerEngine.isMeaningfulName(parsed.name)
      ? parsed.name.trim()
      : MeaningfulNamerEngine.generateTitle(arenaId, options?.customThemePrompt || baseTemplate.name).fullName;

    let arena: SmartArenaConfig;
    if (baseTemplate.id === 'real_world_the_great_garden') {
      arena = SmartArenaOfflineGenerator.buildTheGreatGardenArena(arenaId, true);
    } else if (baseTemplate.id === 'real_world_rasta_cave') {
      arena = SmartArenaOfflineGenerator.buildRastaCaveArena(arenaId, true);
    } else {
      const manifest = GeminiBuildingBlockWorldGenerator.preGenerateWorld(arenaId, seedTitle);
      const validation = GeminiBuildingBlockValidator.validateManifest(manifest);
      if (!validation.valid) {
        console.warn('[SmartArenaAIgenerator] Manifest repairs triggered:', validation.errors);
      }
      arena = GeminiBuildingBlockWorldGenerator.manifestToSmartArena(manifest, arenaId);
    }

    const wResult = RustSafeMath.checkedFinite(Number(parsed.widthFeet), 40, 6400, 'widthFeet');
    const lResult = RustSafeMath.checkedFinite(Number(parsed.lengthFeet), 40, 8000, 'lengthFeet');
    const widthFeet = wResult.ok ? Math.round(wResult.value) : baseTemplate.dimensions.width;
    const lengthFeet = lResult.ok ? Math.round(lResult.value) : baseTemplate.dimensions.height;

    const parsedRenderStyleRaw = typeof parsed.renderStyle === 'string' ? parsed.renderStyle.trim() : '';
    const resolvedStyle =
      parsedRenderStyleRaw === 'Simulated_3-D' ||
      parsedRenderStyleRaw === '2-D' ||
      parsedRenderStyleRaw === '3-D' ||
      parsedRenderStyleRaw === 'Pixelated' ||
      parsedRenderStyleRaw === 'Hybrid'
        ? parsedRenderStyleRaw
        : ProceduralMathEngine.mapProceduralToTemplateRenderStyle(
            ProceduralMathEngine.resolveProceduralRenderStyle(arenaId, promptText)
          );

    const glowColor =
      typeof parsed.gentleGlowColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(parsed.gentleGlowColor)
        ? parsed.gentleGlowColor
        : baseTemplate.gentleGlowColor || '#A7F3D0';

    const resolvedInspiration =
      typeof parsed.realWorldInspiration === 'string' && parsed.realWorldInspiration.trim()
        ? parsed.realWorldInspiration.trim()
        : baseTemplate.realWorldInspiration;

    const resolvedConfigProfile =
      parsed.configurationProfile === 'Path' ||
      parsed.configurationProfile === 'Exploratory' ||
      parsed.configurationProfile === 'Dual-Hybrid' ||
      parsed.configurationProfile === 'Tunnel-Path' ||
      parsed.configurationProfile === 'Bridge-Connector' ||
      parsed.configurationProfile === 'Terraced-Sanctuary'
        ? parsed.configurationProfile
        : baseTemplate.configurationProfile;

    if (baseTemplate.id !== 'real_world_the_great_garden' && baseTemplate.id !== 'real_world_rasta_cave') {
      arena.name = seedTitle;
      arena.predictableName = buildPredictableArenaName(arenaId, seedTitle);
    }
    arena.theme = typeof parsed.theme === 'string' && parsed.theme.trim() ? parsed.theme.trim() : arena.theme;
    arena.configurationProfile = resolvedConfigProfile;
    arena.realWorldInspiration = resolvedInspiration;
    arena.gentleGlowColor = glowColor;
    arena.isAIGenerated = true;

    if (arena.sectors[0]) {
      arena.sectors[0] = {
        ...arena.sectors[0],
        name:
          baseTemplate.id === 'real_world_the_great_garden' || baseTemplate.id === 'real_world_rasta_cave'
            ? arena.sectors[0].name
            : seedTitle,
        renderStyle: resolvedStyle,
        configurationProfile: resolvedConfigProfile || arena.sectors[0].configurationProfile,
        realWorldInspiration: resolvedInspiration || arena.sectors[0].realWorldInspiration,
        gentleGlowColor: glowColor,
        hasSeriesOfPlants: arena.sectors[0].hasSeriesOfPlants ?? baseTemplate.hasSeriesOfPlants,
        hasFlowingRiverBelowPath: arena.sectors[0].hasFlowingRiverBelowPath ?? baseTemplate.hasFlowingRiverBelowPath,
        hasLargeFlowers: arena.sectors[0].hasLargeFlowers ?? baseTemplate.hasLargeFlowers,
        hasMeaningfulCarvings: arena.sectors[0].hasMeaningfulCarvings ?? baseTemplate.hasMeaningfulCarvings,
        isTunnelLike: arena.sectors[0].isTunnelLike ?? baseTemplate.isTunnelLike,
        widthFeet: baseTemplate.movementMode === 'Path' ? baseTemplate.dimensions.width : widthFeet,
        lengthFeet,
        longDescription:
          typeof parsed.longDescription === 'string' && parsed.longDescription.trim()
            ? parsed.longDescription.trim()
            : arena.sectors[0].longDescription,
        visuals: {
          ...arena.sectors[0].visuals,
          skyColor:
            typeof parsed.skyColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(parsed.skyColor)
              ? parsed.skyColor
              : arena.sectors[0].visuals.skyColor,
          horizonColor:
            typeof parsed.horizonColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(parsed.horizonColor)
              ? parsed.horizonColor
              : arena.sectors[0].visuals.horizonColor,
          scenery: Array.isArray(parsed.scenery) && parsed.scenery.length > 0 ? parsed.scenery.slice(0, 6).map(String) : arena.sectors[0].visuals.scenery,
          isGeminiSky: true,
          gentleGlowColor: glowColor,
        },
      };
    }

    GeminiCodeLearningCache.recordGeneratedArena(arena, 1.0, 0.96);
    this.activateArenaForGameplay(arena);
    GeminiLocalArenaStore.saveArena(arena, Boolean(options?.saveLocal));

    options?.onProgress?.(100, `Activated ${arena.predictableName}`, {
      phase: 'complete',
      elapsedMs: Date.now() - startedAt,
      charsReceived: rawText.length,
      activeModel: model,
      attempt: 1,
      maxAttempts: 1,
    });

    return arena;
  }
}
