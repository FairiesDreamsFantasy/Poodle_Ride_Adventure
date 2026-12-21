/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Smart_Arenas/Serializer.ts
 *
 * Compact FNV-1a verified arena serialization for bounded RAM-disk and optional local storage.
 */

import { SmartArenaConfig, SmartArenaSector, ArenaStorageSource } from './Types';
import { buildPredictableArenaName } from './Naming';

export interface SerializedArenaEnvelope {
  schemaVersion: number;
  arenaId: number;
  predictableName: string;
  createdAt: string;
  checksum: string;
  arena: SmartArenaConfig;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export function computeFNV1aChecksum(bytes: Uint8Array): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i += 1) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function sanitizeSectorForStorage(sector: SmartArenaSector, arenaId: number, idx: number): SmartArenaSector {
  return {
    id: typeof sector.id === 'number' ? sector.id : arenaId * 3 + idx + 1,
    name: typeof sector.name === 'string' && sector.name.trim() ? sector.name.trim() : `Sector ${idx + 1}`,
    placeId: typeof sector.placeId === 'string' && sector.placeId.trim() ? sector.placeId.trim() : 'AIGeneratedLevel',
    templateId: typeof sector.templateId === 'string' ? sector.templateId : 'exploratory_manor_rotunda_hall',
    category: typeof sector.category === 'string' ? sector.category : 'Exploratory',
    movementMode: sector.movementMode || 'Exploratory',
    renderStyle: sector.renderStyle || 'Simulated_3-D',
    widthFeet: Number.isFinite(sector.widthFeet) ? Math.max(40, Math.round(sector.widthFeet)) : 1600,
    lengthFeet: Number.isFinite(sector.lengthFeet) ? Math.max(40, Math.round(sector.lengthFeet)) : 1200,
    laneCount: sector.laneCount,
    laneWidthFeet: sector.laneWidthFeet,
    isOutdoor: Boolean(sector.isOutdoor),
    material: sector.material || 'Hardwood',
    primarySurfaceId: sector.primarySurfaceId || 'hardwood',
    substrateSurfaceId: sector.substrateSurfaceId,
    substrateCoupling: sector.substrateCoupling,
    theme: typeof sector.theme === 'string' ? sector.theme : 'Serene',
    gravity: Number.isFinite(sector.gravity) ? sector.gravity : 0.98,
    windSpeed: Number.isFinite(sector.windSpeed) ? sector.windSpeed : 2,
    surfaceType: typeof sector.surfaceType === 'string' ? sector.surfaceType : 'polished manor floor',
    longDescription: typeof sector.longDescription === 'string' ? sector.longDescription.slice(0, 600) : '',
    acoustics: {
      reverbDecaySec: Number.isFinite(sector.acoustics?.reverbDecaySec) ? sector.acoustics.reverbDecaySec : 0.75,
      helmholtzHz: Number.isFinite(sector.acoustics?.helmholtzHz) ? sector.acoustics.helmholtzHz : 120,
      absorptionAlpha: Number.isFinite(sector.acoustics?.absorptionAlpha) ? sector.acoustics.absorptionAlpha : 0.25,
      dopplerFactor: Number.isFinite(sector.acoustics?.dopplerFactor) ? sector.acoustics.dopplerFactor : 0.96,
    },
    visuals: {
      fogDensity: Number.isFinite(sector.visuals?.fogDensity) ? sector.visuals.fogDensity : 0.015,
      skyColor: typeof sector.visuals?.skyColor === 'string' ? sector.visuals.skyColor : '#2B5876',
      horizonColor: typeof sector.visuals?.horizonColor === 'string' ? sector.visuals.horizonColor : '#A8DADC',
      scenery: Array.isArray(sector.visuals?.scenery) ? sector.visuals.scenery.slice(0, 8) : [],
      ambientLight: Number.isFinite(sector.visuals?.ambientLight) ? sector.visuals.ambientLight : 0.9,
      isGeminiSky: Boolean(sector.visuals?.isGeminiSky),
    },
  };
}

export function sanitizeArenaForPersistence(arena: SmartArenaConfig): SmartArenaConfig {
  const safeId = Number.isFinite(arena.id) ? Math.max(0, Math.floor(arena.id)) : 0;
  const cleanName = typeof arena.name === 'string' && arena.name.trim() ? arena.name.trim() : `Arena ${safeId}`;
  const predictableName = arena.predictableName || buildPredictableArenaName(safeId, cleanName);

  return {
    id: safeId,
    name: cleanName,
    predictableName,
    theme: typeof arena.theme === 'string' ? arena.theme : 'Dynamic Poodle Sanctuary',
    templateId: typeof arena.templateId === 'string' ? arena.templateId : 'exploratory_manor_rotunda_hall',
    category: typeof arena.category === 'string' ? arena.category : 'Exploratory',
    isAIGenerated: arena.isAIGenerated ?? false,
    generatedAt: arena.generatedAt || new Date().toISOString(),
    sectors: Array.isArray(arena.sectors)
      ? arena.sectors.slice(0, 6).map((s, idx) => sanitizeSectorForStorage(s, safeId, idx))
      : [],
    hotspots: Array.isArray(arena.hotspots)
      ? arena.hotspots.slice(0, 12).map((h) => ({
          x: Number(h?.x) || 0,
          y: Number(h?.y) || 0,
          type: typeof h?.type === 'string' ? h.type : 'bonus',
        }))
      : [],
  };
}

export function hydrateLoadedArena(
  arena: SmartArenaConfig,
  source: ArenaStorageSource
): SmartArenaConfig {
  const safeId = Number.isFinite(arena.id) ? Math.max(0, Math.floor(arena.id)) : 0;
  const predictableName = arena.predictableName || buildPredictableArenaName(safeId, arena.name);
  return {
    ...arena,
    id: safeId,
    predictableName,
    storageSource: source,
    isAIGenerated: arena.isAIGenerated ?? false,
    sectors: (arena.sectors || []).map((sector, idx) => ({
      ...sector,
      id: typeof sector.id === 'number' ? sector.id : safeId * 3 + idx + 1,
      visuals: {
        ...sector.visuals,
        isGeminiSky: sector.visuals?.isGeminiSky ?? Boolean(arena.isAIGenerated ?? false),
      },
    })),
  };
}

export function encodeArenaToEnvelopeBytes(arena: SmartArenaConfig): {
  envelope: SerializedArenaEnvelope;
  bytes: Uint8Array;
} {
  const sanitized = sanitizeArenaForPersistence(arena);
  const payloadBytes = textEncoder.encode(JSON.stringify(sanitized));
  const checksum = computeFNV1aChecksum(payloadBytes);
  const envelope: SerializedArenaEnvelope = {
    schemaVersion: 1,
    arenaId: sanitized.id,
    predictableName: sanitized.predictableName || buildPredictableArenaName(sanitized.id, sanitized.name),
    createdAt: sanitized.generatedAt || new Date().toISOString(),
    checksum,
    arena: sanitized,
  };
  const bytes = textEncoder.encode(JSON.stringify(envelope));
  return { envelope, bytes };
}

export function decodeArenaFromEnvelope(
  raw: Uint8Array | string | SerializedArenaEnvelope,
  source: ArenaStorageSource
): SmartArenaConfig | null {
  try {
    let parsed: any;
    if (raw instanceof Uint8Array) {
      parsed = JSON.parse(textDecoder.decode(raw));
    } else if (typeof raw === 'string') {
      parsed = JSON.parse(raw);
    } else {
      parsed = raw;
    }

    if (!parsed || typeof parsed !== 'object') return null;
    const candidate: SmartArenaConfig | null =
      parsed.arena && Array.isArray(parsed.arena.sectors)
        ? parsed.arena
        : Array.isArray(parsed.sectors)
        ? parsed
        : null;

    if (!candidate || typeof candidate.name !== 'string' || candidate.sectors.length === 0) {
      return null;
    }

    if (parsed.checksum && parsed.arena) {
      const checkBytes = textEncoder.encode(JSON.stringify(parsed.arena));
      const actual = computeFNV1aChecksum(checkBytes);
      if (actual !== parsed.checksum) {
        console.warn(`[ArenaSerializer] Checksum mismatch for ${parsed.predictableName || candidate.name}.`);
        return null;
      }
    }

    return hydrateLoadedArena(candidate, source);
  } catch {
    return null;
  }
}
