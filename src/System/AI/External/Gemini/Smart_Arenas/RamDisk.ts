/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Smart_Arenas/RamDisk.ts
 *
 * Bounded volatile RAM-disk arena buffer (2-slot / 256 KB strict cap)
 * storing compact UTF-8 bytes and tracking the active Smart Arena for gameplay.
 */

import { SmartArenaConfig, SmartArenaSector, StoredArenaSummary } from './Types';
import { encodeArenaToEnvelopeBytes, decodeArenaFromEnvelope } from './Serializer';
import { buildPredictableArenaName } from './Naming';

interface RamDiskBlock {
  arenaId: number;
  predictableName: string;
  name: string;
  theme: string;
  sectorCount: number;
  createdAt: string;
  isAIGenerated: boolean;
  bytes: Uint8Array;
  byteLength: number;
  lastAccessAt: number;
}

export class VolatileArenaRamDisk {
  public static readonly MAX_SLOTS = 2;
  public static readonly MAX_BYTES = 256 * 1024;
  private slots: Map<number, RamDiskBlock> = new Map();
  private totalBytes: number = 0;
  private evictions: number = 0;
  private hits: number = 0;
  private misses: number = 0;
  private activeArenaId: number | null = null;

  public put(arena: SmartArenaConfig): { stored: boolean; predictableName: string; bytes: number } {
    const { envelope, bytes } = encodeArenaToEnvelopeBytes(arena);
    const arenaId = envelope.arenaId;
    const predictableName = envelope.predictableName || buildPredictableArenaName(arenaId, arena.name);

    if (bytes.byteLength > VolatileArenaRamDisk.MAX_BYTES) {
      this.purgeAll();
      return { stored: false, predictableName, bytes: bytes.byteLength };
    }

    if (this.slots.has(arenaId)) {
      this.evict(arenaId);
    }

    while (
      this.slots.size >= VolatileArenaRamDisk.MAX_SLOTS ||
      this.totalBytes + bytes.byteLength > VolatileArenaRamDisk.MAX_BYTES
    ) {
      const oldestId = this.findOldestArenaId();
      if (oldestId === null) break;
      this.evict(oldestId);
      this.evictions += 1;
    }

    const block: RamDiskBlock = {
      arenaId,
      predictableName,
      name: envelope.arena.name,
      theme: envelope.arena.theme,
      sectorCount: envelope.arena.sectors.length,
      createdAt: envelope.createdAt,
      isAIGenerated: Boolean(envelope.arena.isAIGenerated),
      bytes,
      byteLength: bytes.byteLength,
      lastAccessAt: Date.now(),
    };

    this.slots.set(arenaId, block);
    this.totalBytes += bytes.byteLength;
    this.activeArenaId = arenaId;
    return { stored: true, predictableName, bytes: bytes.byteLength };
  }

  public get(arenaId: number): SmartArenaConfig | null {
    const block = this.slots.get(arenaId);
    if (!block) {
      this.misses += 1;
      return null;
    }
    block.lastAccessAt = Date.now();
    this.hits += 1;
    return decodeArenaFromEnvelope(block.bytes, 'ram_disk');
  }

  public getActiveArena(): SmartArenaConfig | null {
    if (this.activeArenaId !== null) {
      const found = this.get(this.activeArenaId);
      if (found) return found;
    }
    const latest = this.listSummaries()[0];
    return latest ? this.get(latest.arenaId) : null;
  }

  public getActiveSector(): SmartArenaSector | null {
    const active = this.getActiveArena();
    return active?.sectors?.[0] ?? null;
  }

  public setActiveArenaId(arenaId: number | null): void {
    this.activeArenaId = arenaId;
  }

  public getByPredictableName(predictableName: string): SmartArenaConfig | null {
    const target = predictableName.trim().toLowerCase();
    for (const block of this.slots.values()) {
      if (block.predictableName.toLowerCase() === target) {
        return this.get(block.arenaId);
      }
    }
    this.misses += 1;
    return null;
  }

  public has(arenaId: number): boolean {
    return this.slots.has(arenaId);
  }

  public evict(arenaId: number): boolean {
    const existing = this.slots.get(arenaId);
    if (!existing) return false;
    this.totalBytes = Math.max(0, this.totalBytes - existing.byteLength);
    this.slots.delete(arenaId);
    if (this.activeArenaId === arenaId) {
      this.activeArenaId = null;
    }
    return true;
  }

  public purgeAll(): void {
    this.slots.clear();
    this.totalBytes = 0;
    this.activeArenaId = null;
  }

  public listSummaries(): StoredArenaSummary[] {
    return Array.from(this.slots.values())
      .sort((a, b) => b.lastAccessAt - a.lastAccessAt)
      .map((block) => ({
        arenaId: block.arenaId,
        predictableName: block.predictableName,
        name: block.name,
        theme: block.theme,
        sectorCount: block.sectorCount,
        createdAt: block.createdAt,
        source: 'ram_disk',
        bytes: block.byteLength,
        isAIGenerated: block.isAIGenerated,
      }));
  }

  public getDiagnostics() {
    return {
      slotsUsed: this.slots.size,
      maxSlots: VolatileArenaRamDisk.MAX_SLOTS,
      usedBytes: this.totalBytes,
      maxBytes: VolatileArenaRamDisk.MAX_BYTES,
      hits: this.hits,
      misses: this.misses,
      evictions: this.evictions,
    };
  }

  private findOldestArenaId(): number | null {
    let oldestId: number | null = null;
    let oldestTime = Infinity;
    for (const [id, block] of this.slots.entries()) {
      if (block.lastAccessAt < oldestTime) {
        oldestTime = block.lastAccessAt;
        oldestId = id;
      }
    }
    return oldestId;
  }
}

export const SmartArenaRamDisk = new VolatileArenaRamDisk();
