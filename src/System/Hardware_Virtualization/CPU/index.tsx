/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Hardware_Virtualization/CPU/index.tsx
 * 
 * Imprint: Fairies Dreams & Fantasy
 * Ultra-Scientific CPU Virtualization & Execution Subsystem.
 * 
 * Enforces hardware virtualization support as a gamer tool (Section 1 of AGENTS.md):
 * 1. Multi-core frequency scaling and thermal load simulation.
 * 2. Cycles-Per-Instruction (CPI) and FLOPS throughput telemetry.
 * 3. L1 / L2 / L3 cache hit-rate mathematical estimators.
 */

import {
  computeWasmFrameLoadPermille,
  computeWasmFrameDispatchSlot,
  FRAME_BUDGET_MS,
  warmCanonicalKernel,
} from '../../Polyglot/CanonicalKernelHub';

export interface CPUMetrics {
  modelName: string;
  architecture: string;
  virtualCores: number;
  baseClockGHz: number;
  boostClockGHz: number;
  currentClockGHz: number;
  estimatedFLOPS: number;
  l1CacheKB: number;
  l2CacheMB: number;
  l3CacheMB: number;
  cpi: number;
  lastFrameDeltaMs?: number;
  frameLoadPermille?: number;
  dispatchSlot?: number;
}

export class CPULogic {
  private static instance: CPULogic;
  private virtualCores: number = 4;
  private baseClockGHz: number = 3.2;
  private boostClockGHz: number = 5.2;
  private currentClockGHz: number = 3.2;
  private l1CacheKB: number = 512;
  private l2CacheMB: number = 16;
  private l3CacheMB: number = 64;
  private emaFrameDeltaMs: number = FRAME_BUDGET_MS;
  private lastLoadPermille: number = 1000;
  private dispatchSecondIndex: number = 0;
  private dispatchFrameInSecond: number = 0;
  private lastDispatchSlot: number = 0;
  private currentCPI: number = 0.85;

  private constructor() {
    this.detectHardwareConcurrency();
    void warmCanonicalKernel('pra_60fps_pacer');
    void warmCanonicalKernel('pra_kernel_dispatch');
  }

  public static getInstance(): CPULogic {
    if (!CPULogic.instance) {
      CPULogic.instance = new CPULogic();
    }
    return CPULogic.instance;
  }

  private detectHardwareConcurrency(): void {
    if (typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency > 0) {
      this.virtualCores = Math.max(1, Math.trunc(navigator.hardwareConcurrency));
    }
  }

  /**
   * Feeds a live frame delta into the WASM 60 FPS pacer and kernel dispatch scheduler,
   * dynamically calibrating active virtual clock frequency and CPI under load.
   */
  public recordFrameDeltaMs(
    deltaMs: number,
    budgetMs: number = FRAME_BUDGET_MS
  ): { loadPermille: number; dispatchSlot: number } {
    const safeDelta = Number.isFinite(deltaMs) ? Math.min(Math.max(deltaMs, 0.5), 100.0) : FRAME_BUDGET_MS;
    this.emaFrameDeltaMs = 0.2 * safeDelta + 0.8 * this.emaFrameDeltaMs;

    const loadPermille = computeWasmFrameLoadPermille(this.emaFrameDeltaMs, budgetMs);
    this.lastLoadPermille = loadPermille;

    const dispatchSlot = computeWasmFrameDispatchSlot(this.dispatchSecondIndex, this.dispatchFrameInSecond);
    this.lastDispatchSlot = dispatchSlot;
    this.dispatchFrameInSecond++;
    if (this.dispatchFrameInSecond >= 60) {
      this.dispatchFrameInSecond = 0;
      this.dispatchSecondIndex = (this.dispatchSecondIndex + 1) & 0x00ffffff;
    }

    // Scale virtual clock frequency smoothly between baseClockGHz and boostClockGHz based on measured frame pressure
    const loadNormalized = Math.min(1.0, Math.max(0.0, (loadPermille - 500) / 1000));
    this.currentClockGHz = Number(
      (this.baseClockGHz + (this.boostClockGHz - this.baseClockGHz) * loadNormalized).toFixed(2)
    );
    this.currentCPI = Number((0.72 + loadNormalized * 0.48).toFixed(2));

    return { loadPermille, dispatchSlot };
  }

  public getModelName(): string {
    return "Ultra-Scientific Virtual Multi-Core Processor";
  }

  public getClockSpeed(): string {
    return `${this.currentClockGHz.toFixed(2)} GHz`;
  }

  /**
   * Dynamically calculates FLOPS (Floating Point Operations Per Second) capacity.
   */
  public calculateFLOPS(fmaUnitsPerCore: number = 2, vectorWidthFloat32: number = 8): number {
    // FLOPS = Cores * Clock(Hz) * FMA * VectorWidth * 2 (MUL+ADD)
    const clockHz = this.currentClockGHz * 1e9;
    const flops = this.virtualCores * clockHz * fmaUnitsPerCore * vectorWidthFloat32 * 2;
    return Math.round(flops);
  }

  /**
   * Computes estimated cache hit rate based on memory access stride.
   */
  public estimateCacheHitRate(strideBytes: number): { l1HitRate: number; l2HitRate: number; l3HitRate: number } {
    if (strideBytes <= 64) {
      return { l1HitRate: 0.98, l2HitRate: 0.99, l3HitRate: 0.999 };
    } else if (strideBytes <= 512) {
      return { l1HitRate: 0.85, l2HitRate: 0.95, l3HitRate: 0.99 };
    } else {
      return { l1HitRate: 0.60, l2HitRate: 0.80, l3HitRate: 0.92 };
    }
  }

  public getTelemetry(): CPUMetrics {
    const flops = this.calculateFLOPS();
    return {
      modelName: this.getModelName(),
      architecture: "x86_64 / ARM64 Virtual Hybrid",
      virtualCores: this.virtualCores,
      baseClockGHz: this.baseClockGHz,
      boostClockGHz: this.boostClockGHz,
      currentClockGHz: this.currentClockGHz,
      estimatedFLOPS: flops,
      l1CacheKB: this.l1CacheKB,
      l2CacheMB: this.l2CacheMB,
      l3CacheMB: this.l3CacheMB,
      cpi: this.currentCPI,
      lastFrameDeltaMs: Number(this.emaFrameDeltaMs.toFixed(3)),
      frameLoadPermille: this.lastLoadPermille,
      dispatchSlot: this.lastDispatchSlot,
    };
  }
}

export const cpu = CPULogic.getInstance();
