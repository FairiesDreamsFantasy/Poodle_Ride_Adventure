/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Hardware_Virtualization/RAM/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Purely Functional RAM Watermark & Cache Governance Subsystem.
 *
 * Treats memory strictly as a practical tool:
 * 1. Measures real JS heap usage (when exposed by host engine) plus exact tracked bytes
 *    across CanvasCache, SmartArenaRamDisk, and GlobalHardwareRAMDisk.
 * 2. Enforces deterministic soft/hard cache watermarks so offline and web sessions never
 *    leak backing stores, gradients, or decoded geometry across room transitions.
 * 3. Exposes real pressure state ('nominal' | 'elevated' | 'high') to callers.
 */

import {
  trimCanvasCaches,
  getCanvasCacheStats,
} from '../../Engine/Science/Graphical_Renderer/General/CanvasCache';
import { SmartArenaRamDisk } from '../../AI/External/Gemini/Smart_Arenas/RamDisk';
import { SmartArenaSectorGeometryEngine } from '../../AI/External/Gemini/Smart_Arenas/SectorGeometryEngine';
import { GlobalHardwareRAMDisk } from '../../RAM_Disk/General';

export type MemoryPressureLevel = 'nominal' | 'elevated' | 'high';

export interface RAMOptimizationReport {
  timestamp: number;
  evictedCanvasEntries: number;
  evictedSmartArenaDecoded: number;
  reclaimedRamDiskBytes: number;
  clearedGeometryCache: boolean;
  usedMBAfter: number;
  pressureAfter: MemoryPressureLevel;
}

export interface RAMMetrics {
  usedMB: number;
  totalMB: number;
  limitMB: number;
  deviceMemoryGB: number | null;
  pressure: MemoryPressureLevel;
  status: string;
  trackedSubsystemKB: number;
  canvasCacheEntries: number;
  optimizationRuns: number;
}

export class RAMLogic {
  private static instance: RAMLogic;
  private totalUsageMB: number = 0;
  private trackedSubsystemKB: number = 0;
  private canvasCacheEntries: number = 0;
  private limitMB: number = 512;
  private deviceMemoryGB: number | null = null;
  private optimizationRuns: number = 0;
  private lastOptimizationReport: RAMOptimizationReport | null = null;

  private constructor() {
    this.detectHostMemoryEnvelope();
  }

  public static getInstance(): RAMLogic {
    if (!RAMLogic.instance) {
      RAMLogic.instance = new RAMLogic();
    }
    return RAMLogic.instance;
  }

  private detectHostMemoryEnvelope(): void {
    if (typeof navigator !== 'undefined') {
      const dm = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
      if (typeof dm === 'number' && Number.isFinite(dm) && dm > 0) {
        this.deviceMemoryGB = dm;
        // Practical working-set cap scales sensibly with real host RAM without wasting memory
        this.limitMB = Math.min(2048, Math.max(256, Math.round(dm * 256)));
      }
    }
  }

  public monitorUsage(): void {
    const canvasStats = getCanvasCacheStats();
    const smartArenaDiag = SmartArenaRamDisk.getDiagnostics();
    const hwRamDiskBytes = GlobalHardwareRAMDisk.getAllocatedBytes();
    this.canvasCacheEntries = canvasStats.totalEntries;
    const trackedBytes = hwRamDiskBytes + smartArenaDiag.usedBytes + canvasStats.totalEntries * 2048;
    this.trackedSubsystemKB = Math.round(trackedBytes / 1024);

    if (typeof performance !== 'undefined' && (performance as unknown as { memory?: { usedJSHeapSize?: number; jsHeapSizeLimit?: number } }).memory) {
      const memory = (performance as unknown as { memory: { usedJSHeapSize?: number; jsHeapSizeLimit?: number } }).memory;
      if (typeof memory.usedJSHeapSize === 'number' && Number.isFinite(memory.usedJSHeapSize)) {
        this.totalUsageMB = Number((memory.usedJSHeapSize / (1024 * 1024)).toFixed(1));
      }
      if (typeof memory.jsHeapSizeLimit === 'number' && Number.isFinite(memory.jsHeapSizeLimit) && memory.jsHeapSizeLimit > 0) {
        this.limitMB = Math.max(256, Math.round(memory.jsHeapSizeLimit / (1024 * 1024)));
      }
    } else {
      this.totalUsageMB = Number((trackedBytes / (1024 * 1024)).toFixed(2));
    }
  }

  public getPressureLevel(): MemoryPressureLevel {
    const ratio = this.limitMB > 0 ? this.totalUsageMB / this.limitMB : 0;
    if (ratio >= 0.72 || this.trackedSubsystemKB > 48 * 1024) return 'high';
    if (ratio >= 0.50 || this.trackedSubsystemKB > 24 * 1024) return 'elevated';
    return 'nominal';
  }

  public getStatus(): string {
    this.monitorUsage();
    const pressure = this.getPressureLevel();
    return `RAM Tool: ${this.totalUsageMB}MB / ${this.limitMB}MB budget (${this.trackedSubsystemKB}KB tracked caches, pressure: ${pressure}).`;
  }

  /**
   * Reclaims stale cached gradients/patterns, decoded Smart Arena caches, expired RAM Disk
   * blocks, and (when pressure is high or aggressive mode is requested) sector geometry caches.
   */
  public optimize(aggressive: boolean = false): void {
    this.monitorUsage();
    const pressure = this.getPressureLevel();
    const highPressure = aggressive || pressure === 'high';
    const elevated = highPressure || pressure === 'elevated';

    const targetCanvasEntries = highPressure ? 8 : elevated ? 16 : 32;
    const evictedCanvasEntries = trimCanvasCaches(targetCanvasEntries);
    const evictedSmartArenaDecoded = SmartArenaRamDisk.trimDecodedCache();
    const reclaimedRamDiskBytes = GlobalHardwareRAMDisk.trim(
      highPressure ? 12 * 1024 * 1024 : 24 * 1024 * 1024,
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
      pressureAfter: this.getPressureLevel(),
    };
  }

  public getLastOptimizationReport(): RAMOptimizationReport | null {
    return this.lastOptimizationReport ? { ...this.lastOptimizationReport } : null;
  }

  /**
   * Computes exact RGBA framebuffer byte footprint for a given backing-store size and buffer count.
   */
  public estimateFramebufferMB(width: number, height: number, buffers: number = 2): number {
    const bytes = Math.max(0, width) * Math.max(0, height) * 4 * Math.max(1, buffers);
    return Number((bytes / (1024 * 1024)).toFixed(2));
  }

  public getTelemetry(): RAMMetrics {
    this.monitorUsage();
    return {
      usedMB: this.totalUsageMB,
      totalMB: this.limitMB,
      limitMB: this.limitMB,
      deviceMemoryGB: this.deviceMemoryGB,
      pressure: this.getPressureLevel(),
      status: this.getStatus(),
      trackedSubsystemKB: this.trackedSubsystemKB,
      canvasCacheEntries: this.canvasCacheEntries,
      optimizationRuns: this.optimizationRuns,
    };
  }
}

export const ram = RAMLogic.getInstance();
