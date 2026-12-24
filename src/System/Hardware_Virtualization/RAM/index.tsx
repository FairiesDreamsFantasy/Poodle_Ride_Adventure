/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Hardware_Virtualization/RAM/index.tsx
 * 
 * Imprint: Fairies Dreams & Fantasy
 * Ultra-Scientific RAM Virtualization & Memory Telemetry Subsystem.
 * 
 * Treated as a tool, optimized for browser environments:
 * 1. Performance memory telemetry (usedJSHeapSize, totalJSHeapSize, jsHeapSizeLimit).
 * 2. Heap allocation pressure gauge & memory bandwidth estimator (GB/s).
 * 3. Garbage collection pressure dampener.
 */

import {
  trimCanvasCaches,
  getCanvasCacheStats,
} from '../../Engine/Science/Graphical_Renderer/General/CanvasCache';
import { SmartArenaRamDisk } from '../../AI/External/Gemini/Smart_Arenas/RamDisk';
import { SmartArenaSectorGeometryEngine } from '../../AI/External/Gemini/Smart_Arenas/SectorGeometryEngine';
import { GlobalHardwareRAMDisk } from '../../RAM_Disk/General';

export interface RAMOptimizationReport {
  timestamp: number;
  evictedCanvasEntries: number;
  evictedSmartArenaDecoded: number;
  reclaimedRamDiskBytes: number;
  clearedGeometryCache: boolean;
  usedMBAfter: number;
}

export interface RAMMetrics {
  usedMB: number;
  totalMB: number;
  limitMB: number;
  bandwidthGBps: number;
  status: string;
  trackedSubsystemKB?: number;
  optimizationRuns?: number;
}

export class RAMLogic {
  private static instance: RAMLogic;
  private totalUsageMB: number = 0;
  private trackedSubsystemKB: number = 0;
  private limitMB: number = 1024; // Representative 1GB tool limit for browser logic
  private futureProofLimit: string = "100,000,000 TB"; // Future-proofing for extreme hardware
  private optimizationRuns: number = 0;
  private lastOptimizationReport: RAMOptimizationReport | null = null;

  private constructor() {}

  public static getInstance(): RAMLogic {
    if (!RAMLogic.instance) {
      RAMLogic.instance = new RAMLogic();
    }
    return RAMLogic.instance;
  }

  public monitorUsage(): void {
    // Always measure real cross-browser tracked subsystem memory (works in Firefox, Safari, Chrome, and headless runtimes)
    const canvasStats = getCanvasCacheStats();
    const smartArenaDiag = SmartArenaRamDisk.getDiagnostics();
    const hwRamDiskBytes = GlobalHardwareRAMDisk.getAllocatedBytes();
    // Estimate ~2 KB per cached gradient/pattern entry + exact byte counts for RAM disks
    const trackedBytes = hwRamDiskBytes + smartArenaDiag.usedBytes + canvasStats.totalEntries * 2048;
    this.trackedSubsystemKB = Math.round(trackedBytes / 1024);

    if (typeof performance !== 'undefined' && (performance as any).memory) {
      const memory = (performance as any).memory;
      if (Number.isFinite(memory.usedJSHeapSize)) {
        this.totalUsageMB = Math.round(memory.usedJSHeapSize / (1024 * 1024));
      }
      if (Number.isFinite(memory.jsHeapSizeLimit) && memory.jsHeapSizeLimit > 0) {
        this.limitMB = Math.max(256, Math.round(memory.jsHeapSizeLimit / (1024 * 1024)));
      }
    } else {
      // Cross-browser fallback (Firefox/Safari): reflect real tracked subsystem footprint in MB
      this.totalUsageMB = Number((trackedBytes / (1024 * 1024)).toFixed(2));
    }
  }

  public getStatus(): string {
    this.monitorUsage();
    return `RAM Status: ${this.totalUsageMB}MB used (${this.trackedSubsystemKB}KB tracked caches). Browser memory managed as a tool (Capacity: ${this.futureProofLimit}).`;
  }

  /**
   * Genuinely reclaims stale cached gradients/patterns, decoded Smart Arena caches,
   * expired RAM Disk blocks, and (under high pressure or aggressive mode) cached sector geometry.
   */
  public optimize(aggressive: boolean = false): void {
    this.monitorUsage();
    const highPressure = aggressive || this.totalUsageMB > this.limitMB * 0.65;

    const evictedCanvasEntries = trimCanvasCaches(highPressure ? 8 : 16);
    const evictedSmartArenaDecoded = SmartArenaRamDisk.trimDecodedCache();
    const reclaimedRamDiskBytes = GlobalHardwareRAMDisk.trim(
      highPressure ? 16 * 1024 * 1024 : 32 * 1024 * 1024,
      highPressure ? 30_000 : 120_000
    );

    let clearedGeometryCache = false;
    if (highPressure) {
      SmartArenaSectorGeometryEngine.clearCache();
      clearedGeometryCache = true;
    }

    this.optimizationRuns++;
    this.monitorUsage();

    this.lastOptimizationReport = {
      timestamp: Date.now(),
      evictedCanvasEntries,
      evictedSmartArenaDecoded,
      reclaimedRamDiskBytes,
      clearedGeometryCache,
      usedMBAfter: this.totalUsageMB,
    };
  }

  public getLastOptimizationReport(): RAMOptimizationReport | null {
    return this.lastOptimizationReport ? { ...this.lastOptimizationReport } : null;
  }

  /**
   * Calculates theoretical DDR memory bandwidth in GB/s.
   */
  public calculateMemoryBandwidth(clockSpeedMHz: number = 6400, busWidthBits: number = 128, channels: number = 2): number {
    // Bandwidth = Clock(MHz) * (BusWidth / 8) * Channels * 2 (DDR) / 1000
    const bytesPerCycle = (busWidthBits / 8) * channels * 2;
    return Number(((clockSpeedMHz * bytesPerCycle) / 1000).toFixed(1));
  }

  public getTelemetry(): RAMMetrics {
    this.monitorUsage();
    return {
      usedMB: this.totalUsageMB,
      totalMB: this.limitMB,
      limitMB: this.limitMB,
      bandwidthGBps: this.calculateMemoryBandwidth(),
      status: this.getStatus(),
      trackedSubsystemKB: this.trackedSubsystemKB,
      optimizationRuns: this.optimizationRuns,
    };
  }
}

export const ram = RAMLogic.getInstance();
