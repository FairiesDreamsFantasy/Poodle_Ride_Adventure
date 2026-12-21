/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Smart_Arenas/LocalArenaStoreBridge.ts
 *
 * Optional gated localStorage collection store for Poodle Ride Adventure arenas.
 */

import { SmartArenaConfig, StoredArenaSummary } from './Types';
import { encodeArenaToEnvelopeBytes, decodeArenaFromEnvelope } from './Serializer';
import { formatArenaSequenceId } from './Naming';

const LOCAL_ARENA_INDEX_KEY = 'pra_smart_arena_index_v1';
const LOCAL_ARENA_ITEM_PREFIX = 'pra_smart_arena_item_v1_';
const MAX_LOCAL_STORED_ARENAS = 6;

interface LocalArenaIndexEntry {
  arenaId: number;
  predictableName: string;
  name: string;
  theme: string;
  sectorCount: number;
  createdAt: string;
  bytes: number;
  isAIGenerated: boolean;
  storageKey: string;
}

function readIndex(): LocalArenaIndexEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_ARENA_INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeIndex(entries: LocalArenaIndexEntry[]): void {
  try {
    localStorage.setItem(LOCAL_ARENA_INDEX_KEY, JSON.stringify(entries));
  } catch (err) {
    console.warn('[GeminiLocalArenaStore] Failed updating local arena index:', err);
  }
}

export const GeminiLocalArenaStore = {
  saveArena(arena: SmartArenaConfig, enabled: boolean): StoredArenaSummary | null {
    if (!enabled) return null;
    try {
      const { envelope, bytes } = encodeArenaToEnvelopeBytes(arena);
      const storageKey = `${LOCAL_ARENA_ITEM_PREFIX}${formatArenaSequenceId(envelope.arenaId)}`;
      const jsonStr = new TextDecoder().decode(bytes);
      localStorage.setItem(storageKey, jsonStr);

      const nextEntry: LocalArenaIndexEntry = {
        arenaId: envelope.arenaId,
        predictableName: envelope.predictableName,
        name: envelope.arena.name,
        theme: envelope.arena.theme,
        sectorCount: envelope.arena.sectors.length,
        createdAt: envelope.createdAt,
        bytes: bytes.byteLength,
        isAIGenerated: Boolean(envelope.arena.isAIGenerated),
        storageKey,
      };

      const filtered = readIndex().filter((e) => e.arenaId !== envelope.arenaId);
      const updated = [nextEntry, ...filtered];
      while (updated.length > MAX_LOCAL_STORED_ARENAS) {
        const evicted = updated.pop();
        if (evicted?.storageKey) {
          localStorage.removeItem(evicted.storageKey);
        }
      }
      writeIndex(updated);

      return {
        arenaId: nextEntry.arenaId,
        predictableName: nextEntry.predictableName,
        name: nextEntry.name,
        theme: nextEntry.theme,
        sectorCount: nextEntry.sectorCount,
        createdAt: nextEntry.createdAt,
        source: 'local_storage',
        bytes: nextEntry.bytes,
        isAIGenerated: nextEntry.isAIGenerated,
      };
    } catch (err) {
      console.warn('[GeminiLocalArenaStore] Local storage save skipped:', err);
      return null;
    }
  },

  loadArena(arenaId: number): SmartArenaConfig | null {
    try {
      const storageKey = `${LOCAL_ARENA_ITEM_PREFIX}${formatArenaSequenceId(arenaId)}`;
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      return decodeArenaFromEnvelope(raw, 'local_storage');
    } catch {
      return null;
    }
  },

  loadArenaByPredictableName(predictableName: string): SmartArenaConfig | null {
    const target = predictableName.trim().toLowerCase();
    const match = readIndex().find((e) => e.predictableName.toLowerCase() === target);
    if (!match) return null;
    return this.loadArena(match.arenaId);
  },

  listSavedArenas(): StoredArenaSummary[] {
    return readIndex().map((entry) => ({
      arenaId: entry.arenaId,
      predictableName: entry.predictableName,
      name: entry.name,
      theme: entry.theme,
      sectorCount: entry.sectorCount,
      createdAt: entry.createdAt,
      source: 'local_storage',
      bytes: entry.bytes,
      isAIGenerated: entry.isAIGenerated,
    }));
  },

  removeArena(arenaId: number): boolean {
    try {
      const storageKey = `${LOCAL_ARENA_ITEM_PREFIX}${formatArenaSequenceId(arenaId)}`;
      localStorage.removeItem(storageKey);
      const filtered = readIndex().filter((e) => e.arenaId !== arenaId);
      writeIndex(filtered);
      return true;
    } catch {
      return false;
    }
  },

  clearAll(): void {
    try {
      for (const entry of readIndex()) {
        if (entry.storageKey) localStorage.removeItem(entry.storageKey);
      }
      localStorage.removeItem(LOCAL_ARENA_INDEX_KEY);
    } catch {
      // Ignore cleanup errors
    }
  },
};
