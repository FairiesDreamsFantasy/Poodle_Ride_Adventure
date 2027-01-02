/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Hardware_Virtualization/CPU/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Purely Functional Single-Core Cooperative CPU Pacer & Frame-Budget Scheduler.
 *
 * Treats the processor as a disciplined tool rather than a multi-core vanity burden:
 * 1. Intentionally caps active game-loop execution to 1 cooperative execution thread/core
 *    (procedural graphics & physics run cleanly inside a bounded 16.67ms frame slice
 *    without arbitrarily spawning background worker threads or hogging host cores).
 * 2. Measures real frame-delta exponential moving average (EMA), frame jitter variance,
 *    and remaining millisecond headroom via the canonical WASM 60 FPS pacer.
 * 3. Exposes real cooperative task-slice budgeting (`canRunOptionalTask`, `getRemainingBudgetMs`)
 *    so optional procedural refinements yield cleanly when frame headroom tightens.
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
  /** Always 1: procedural engine intentionally respects a single cooperative core budget. */
  allocatedCores: number;
  /** Host-reported logical core count (advisory only; never arbitrarily saturated). */
  hostLogicalCores: number;
  /** Backwards-compatible alias for allocatedCores (1). */
  virtualCores: number;
  targetFrameBudgetMs: number;
  emaFrameDeltaMs: number;
  frameJitterMs: number;
  remainingBudgetMs: number;
  loadRatio: number;
  frameLoadPermille: number;
  dispatchSlot: number;
  thermalThrottleRecommended: boolean;
  /** Backwards-compatible telemetry fields computed from measured frame pacing. */
  lastFrameDeltaMs: number;
}

export class CPULogic {
  private static instance: CPULogic;
  /** Strictly 1 active execution core budget — never arbitrarily hogs multi-core CPUs. */
  private readonly allocatedCores: number = 1;
  private hostLogicalCores: number = 1;
  private emaFrameDeltaMs: number = FRAME_BUDGET_MS;
  private emaJitterMs: number = 0;
  private lastRawDeltaMs: number = FRAME_BUDGET_MS;
  private lastBudgetMs: number = FRAME_BUDGET_MS;
  private lastLoadPermille: number = 1000;
  private dispatchSecondIndex: number = 0;
  private dispatchFrameInSecond: number = 0;
  private lastDispatchSlot: number = 0;

  private constructor() {
    this.detectHostLogicalCores();
    void warmCanonicalKernel('pra_60fps_pacer');
    void warmCanonicalKernel('pra_kernel_dispatch');
  }

  public static getInstance(): CPULogic {
    if (!CPULogic.instance) {
      CPULogic.instance = new CPULogic();
    }
    return CPULogic.instance;
  }

  private detectHostLogicalCores(): void {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      Number.isFinite(navigator.hardwareConcurrency) &&
      navigator.hardwareConcurrency >= 1
    ) {
      this.hostLogicalCores = Math.max(1, Math.trunc(navigator.hardwareConcurrency));
    }
  }

  /**
   * Feeds a live frame delta into the WASM 60 FPS pacer and kernel dispatch scheduler,
   * updating real EMA frame duration, jitter variance, and cooperative headroom.
   */
  public recordFrameDeltaMs(
    deltaMs: number,
    budgetMs: number = FRAME_BUDGET_MS
  ): { loadPermille: number; dispatchSlot: number } {
    const safeBudget = Number.isFinite(budgetMs) && budgetMs > 1 ? budgetMs : FRAME_BUDGET_MS;
    const safeDelta = Number.isFinite(deltaMs) ? Math.min(Math.max(deltaMs, 0.5), 100.0) : safeBudget;

    const instantaneousJitter = Math.abs(safeDelta - this.lastRawDeltaMs);
    this.lastRawDeltaMs = safeDelta;
    this.lastBudgetMs = safeBudget;
    this.emaFrameDeltaMs = 0.2 * safeDelta + 0.8 * this.emaFrameDeltaMs;
    this.emaJitterMs = 0.15 * instantaneousJitter + 0.85 * this.emaJitterMs;

    const loadPermille = computeWasmFrameLoadPermille(this.emaFrameDeltaMs, safeBudget);
    this.lastLoadPermille = loadPermille;

    const dispatchSlot = computeWasmFrameDispatchSlot(this.dispatchSecondIndex, this.dispatchFrameInSecond);
    this.lastDispatchSlot = dispatchSlot;
    this.dispatchFrameInSecond++;
    if (this.dispatchFrameInSecond >= 60) {
      this.dispatchFrameInSecond = 0;
      this.dispatchSecondIndex = (this.dispatchSecondIndex + 1) & 0x00ffffff;
    }

    return { loadPermille, dispatchSlot };
  }

  /**
   * Returns remaining cooperative CPU time in the current frame budget (ms).
   */
  public getRemainingBudgetMs(elapsedInFrameMs: number = this.emaFrameDeltaMs): number {
    const used = Number.isFinite(elapsedInFrameMs) ? Math.max(0, elapsedInFrameMs) : this.emaFrameDeltaMs;
    return Number(Math.max(0, this.lastBudgetMs - used).toFixed(3));
  }

  /**
   * Decides cleanly whether an optional background procedural refinement (e.g., cache pre-warm
   * or non-critical ambient calculation) fits inside our single-core frame budget.
   */
  public canRunOptionalTask(estimatedCostMs: number = 1.5, reserveMs: number = 2.0): boolean {
    return this.emaFrameDeltaMs + estimatedCostMs + reserveMs <= this.lastBudgetMs;
  }

  public getAllocatedCoreCount(): number {
    return this.allocatedCores;
  }

  public getHostLogicalCoreCount(): number {
    return this.hostLogicalCores;
  }

  public getModelName(): string {
    return 'Cooperative Single-Core Frame-Budget Engine';
  }

  public getClockSpeed(): string {
    const hz = this.emaFrameDeltaMs > 0 ? Math.round(1000 / this.emaFrameDeltaMs) : 60;
    return `${hz} Hz paced (${this.allocatedCores}/${this.hostLogicalCores} core budget)`;
  }

  /**
   * Returns measured frame throughput in frames/sec based on real EMA frame time.
   */
  public getMeasuredFPS(): number {
    if (this.emaFrameDeltaMs <= 0) return 60;
    return Number((1000 / this.emaFrameDeltaMs).toFixed(1));
  }

  /**
   * Estimates spatial cache locality efficiency for sequential vs. strided canvas/typed-array reads.
   */
  public estimateCacheHitRate(strideBytes: number): { l1HitRate: number; l2HitRate: number; l3HitRate: number } {
    const safeStride = Math.max(1, Math.abs(strideBytes));
    if (safeStride <= 64) {
      return { l1HitRate: 0.98, l2HitRate: 0.99, l3HitRate: 0.999 };
    }
    if (safeStride <= 512) {
      return { l1HitRate: 0.85, l2HitRate: 0.95, l3HitRate: 0.99 };
    }
    return { l1HitRate: 0.60, l2HitRate: 0.80, l3HitRate: 0.92 };
  }

  public getTelemetry(): CPUMetrics {
    const loadRatio = Number((this.emaFrameDeltaMs / Math.max(1, this.lastBudgetMs)).toFixed(3));
    return {
      modelName: this.getModelName(),
      architecture: 'Single-Core Cooperative WASM/JS Pacer',
      allocatedCores: this.allocatedCores,
      hostLogicalCores: this.hostLogicalCores,
      virtualCores: this.allocatedCores,
      targetFrameBudgetMs: Number(this.lastBudgetMs.toFixed(3)),
      emaFrameDeltaMs: Number(this.emaFrameDeltaMs.toFixed(3)),
      frameJitterMs: Number(this.emaJitterMs.toFixed(3)),
      remainingBudgetMs: this.getRemainingBudgetMs(),
      loadRatio,
      frameLoadPermille: this.lastLoadPermille,
      dispatchSlot: this.lastDispatchSlot,
      thermalThrottleRecommended: loadRatio > 1.08,
      lastFrameDeltaMs: Number(this.emaFrameDeltaMs.toFixed(3)),
    };
  }
}

export const cpu = CPULogic.getInstance();
