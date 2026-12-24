/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System Hardware RAM Disk Engine
 * Dedicated ultra-high-speed in-memory storage subsystem for physical and virtual machines.
 * Provides zero-latency asset caching, fast buffer swaps, volatile memory banks,
 * and hardware RAM-backed temporary drive mounting.
 */

export interface RAMDiskConfig {
  diskId: string;
  label: string;
  capacityBytes: number;
  sectorSizeBytes: number;
  mounted: boolean;
  volatile: true;
}

export interface RAMDiskBlock {
  address: number;
  size: number;
  data: Uint8Array | null;
  timestamp: number;
}

export class HardwareRAMDiskEngine {
  private config: RAMDiskConfig;
  private memoryBlocks: Map<number, RAMDiskBlock> = new Map();
  private allocatedBytes: number = 0;

  constructor(capacityMB: number = 64) {
    this.config = {
      diskId: 'RAM_DISK_0',
      label: 'POODLE_HIGH_SPEED_RAM_DISK',
      capacityBytes: capacityMB * 1024 * 1024,
      sectorSizeBytes: 4096,
      mounted: true,
      volatile: true
    };
  }

  public getConfig(): RAMDiskConfig {
    return { ...this.config };
  }

  public writeBlock(address: number, data: Uint8Array): boolean {
    if (data.byteLength > this.config.capacityBytes) {
      return false;
    }

    const existing = this.memoryBlocks.get(address);
    const prevSize = existing ? existing.size : 0;

    // Automatically evict oldest blocks (LRU) if needed to satisfy strict capacity bounds
    let projectedBytes = this.allocatedBytes - prevSize + data.byteLength;
    if (projectedBytes > this.config.capacityBytes) {
      for (const [evictAddress, evictBlock] of this.memoryBlocks.entries()) {
        if (evictAddress === address) continue;
        this.memoryBlocks.delete(evictAddress);
        this.allocatedBytes = Math.max(0, this.allocatedBytes - evictBlock.size);
        projectedBytes = this.allocatedBytes - prevSize + data.byteLength;
        if (projectedBytes <= this.config.capacityBytes) break;
      }
      if (projectedBytes > this.config.capacityBytes) {
        return false;
      }
    }

    if (existing) {
      // Refresh LRU insertion position
      this.memoryBlocks.delete(address);
      this.allocatedBytes = Math.max(0, this.allocatedBytes - prevSize);
    }

    const block: RAMDiskBlock = {
      address,
      size: data.byteLength,
      data: new Uint8Array(data),
      timestamp: Date.now()
    };
    this.memoryBlocks.set(address, block);
    this.allocatedBytes += data.byteLength;
    return true;
  }

  public readBlock(address: number): Uint8Array | null {
    const block = this.memoryBlocks.get(address);
    if (!block) return null;
    block.timestamp = Date.now();
    // Move to most-recently-used position
    this.memoryBlocks.delete(address);
    this.memoryBlocks.set(address, block);
    return block.data;
  }

  public deleteBlock(address: number): boolean {
    const existing = this.memoryBlocks.get(address);
    if (!existing) return false;
    this.memoryBlocks.delete(address);
    this.allocatedBytes = Math.max(0, this.allocatedBytes - existing.size);
    return true;
  }

  /**
   * Reclaims stale or excess RAM Disk blocks down to targetMaxBytes (default: 50% capacity)
   * and/or evicts blocks older than maxAgeMs. Returns total bytes reclaimed.
   */
  public trim(targetMaxBytes: number = Math.floor(this.config.capacityBytes * 0.5), maxAgeMs: number = 120_000): number {
    const now = Date.now();
    let reclaimed = 0;

    for (const [address, block] of this.memoryBlocks.entries()) {
      const expired = maxAgeMs > 0 && now - block.timestamp > maxAgeMs;
      const overTarget = this.allocatedBytes > targetMaxBytes;
      if (!expired && !overTarget) break;
      this.memoryBlocks.delete(address);
      this.allocatedBytes = Math.max(0, this.allocatedBytes - block.size);
      reclaimed += block.size;
    }

    return reclaimed;
  }

  public clear(): void {
    this.memoryBlocks.clear();
    this.allocatedBytes = 0;
  }

  public getBlockCount(): number {
    return this.memoryBlocks.size;
  }

  public getAllocatedBytes(): number {
    return this.allocatedBytes;
  }

  public getFreeBytes(): number {
    return Math.max(0, this.config.capacityBytes - this.allocatedBytes);
  }
}

export const GlobalHardwareRAMDisk = new HardwareRAMDiskEngine();
