/**
 * System/AI/External/Gemini/Smart_Arenas/Generator.ts
 *
 * Orchestrates Smart Arena generation, runtime Place/Surface registration,
 * RAM-disk caching, and server-side Gemini synthesis with Zion safety filtering.
 */

import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place/General';
import { SurfaceResolverEngine } from '@/src/System/Engine/Resolver/Surface';
import { ArenaTemplateRegistry } from '../Arena/Template';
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

export class SmartArenaAIgenerator {
  public static activateArenaForGameplay(
    arena: SmartArenaConfig,
    targetAreaId: string = 'AIGeneratedLevel'
  ): SmartArenaConfig {
    SmartArenaRamDisk.put(arena);
    const primarySector = arena.sectors[0];
    if (primarySector) {
      PlaceResolverGeneralEngine.registerDynamicPlace({
        id: targetAreaId,
        name: primarySector.name,
        width: primarySector.widthFeet,
        height: primarySector.lengthFeet,
        material: primarySector.material,
        isOutdoor: primarySector.isOutdoor,
      });

      SurfaceResolverEngine.registerDynamicArenaSurface(targetAreaId, {
        areaId: targetAreaId,
        primarySurfaceId: primarySector.primarySurfaceId,
        substrateSurfaceId: primarySector.substrateSurfaceId,
        substrateCoupling: primarySector.substrateCoupling,
        isOutdoor: primarySector.isOutdoor,
      });
    }
    return arena;
  }

  public static ensureActiveArena(
    defaultArenaId: number = 1,
    options?: { category?: string; templateId?: string }
  ): SmartArenaConfig {
    const existing = SmartArenaRamDisk.getActiveArena();
    if (existing) {
      return this.activateArenaForGameplay(existing);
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

    if (!options?.forceRegenerate) {
      const ramHit = SmartArenaRamDisk.get(arenaId);
      if (ramHit) {
        this.activateArenaForGameplay(ramHit);
        options?.onProgress?.(100, `Loaded ${ramHit.predictableName} from Volatile RAM Disk`);
        return ramHit;
      }
    }

    const baseTemplate =
      (options?.templateId && ArenaTemplateRegistry.getById(options.templateId)) ||
      (options?.category && ArenaTemplateRegistry.getByCategory(options.category)[0]) ||
      ArenaTemplateRegistry.sampleArchetype(arenaId);

    const promptText = options?.customThemePrompt?.trim() || baseTemplate.themePhrase;
    const preCheck = AISafetyFilter.evaluate(promptText);
    if (!preCheck.safe) {
      throw new Error(preCheck.reason || `Zion Safeguard blocked arena prompt (${preCheck.category}).`);
    }

    options?.onProgress?.(25, 'Synthesizing Poodle Arena via Gemini...', {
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
      'You are an artistic world designer for Poodle Ride Adventure (family-friendly game). Strictly zero sex, erotica, pornography, or fetishism. Respond ONLY with valid JSON containing keys: name, theme, widthFeet (between 800 and 3200, never 2000x2000), lengthFeet (between 800 and 3600), skyColor (hex), horizonColor (hex), scenery (array of 3 wholesome strings), longDescription (2 kid-safe architectural/acoustic sentences).';

    const res = await fetch(GEMINI_CLIENT_DEFAULTS.generateEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userKey ? { 'x-gemini-user-key': userKey } : {}),
      },
      body: JSON.stringify({
        model,
        prompt: `Create an original arena inspired by "${baseTemplate.name}" (${baseTemplate.category}/${baseTemplate.subcategory}, surface: ${baseTemplate.surfaceType}, movement: ${baseTemplate.movementMode}). User direction: ${promptText}`,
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

    let parsed: Record<string, any> = {};
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error('Gemini returned malformed JSON for Smart Arena blueprint.');
    }

    const arena = SmartArenaOfflineGenerator.generateFromTemplate(arenaId, baseTemplate, {
      placeId: 'AIGeneratedLevel',
      isAIGenerated: true,
    });

    const rawW = Number(parsed.widthFeet);
    const rawH = Number(parsed.lengthFeet);
    const widthFeet = Number.isFinite(rawW) && rawW >= 40 && rawW <= 6400 ? Math.round(rawW) : baseTemplate.dimensions.width;
    const lengthFeet = Number.isFinite(rawH) && rawH >= 40 && rawH <= 8000 ? Math.round(rawH) : baseTemplate.dimensions.height;

    const cleanName = typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : arena.name;
    arena.name = cleanName;
    arena.predictableName = buildPredictableArenaName(arenaId, cleanName);
    arena.theme = typeof parsed.theme === 'string' && parsed.theme.trim() ? parsed.theme.trim() : arena.theme;

    arena.sectors[0] = {
      ...arena.sectors[0],
      name: cleanName,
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
      },
    };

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
