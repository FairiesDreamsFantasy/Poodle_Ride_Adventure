/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Ultra-Precise Visuals Engine Core
 * Zero-spike frame scheduling, double-buffered rendering mathematical helpers, exponential frame rate stabilization, and golden ratio aesthetics.
 */

import {
  CANONICAL_KERNELS,
  warmAllCanonicalKernels,
  warmCanonicalKernel,
  computeWasmFrameLoadPermille,
  isKernelInstantiated,
} from '../../../Polyglot/CanonicalKernelHub';
import { cpu } from '../../../Hardware_Virtualization/CPU';

export interface VisualEngineMetrics {
  targetFPS: number;
  measuredFPS: number;
  frameDeltaMs: number;
  frameBudgetMs: number;
  renderScale: number;
  zeroSpikeSmoothing: boolean;
  wasmAccelerated: boolean;
}

/** Valid WASM module exporting `op(dtMicros: i32, budgetMicros: i32) -> i32` returning normalized milli-frames */
export const SIXTY_FPS_WASM_BINARY = CANONICAL_KERNELS.pra_60fps_pacer.wasmBinary;

export class VisualEngineCore {
  private targetFPS: number = 60;
  private lastFrameTime: number = 0;
  private readonly deltaRing = new Float64Array(10);
  private deltaRingIndex: number = 0;
  private deltaRingCount: number = 0;
  private deltaRingSum: number = 0;
  private emaDelta: number = 1000 / 60;
  public static readonly GOLDEN_RATIO: number = 1.618033988749895;
  public static readonly TARGET_60_FPS: number = 60;
  public static readonly FRAME_BUDGET_60_MS: number = 1000 / 60;
  public static readonly VSYNC_JITTER_TOLERANCE_MS: number = 1.5;

  constructor(targetFPS: number = 60) {
    this.targetFPS = Math.max(30, targetFPS);
    this.emaDelta = 1000 / this.targetFPS;
    this.lastFrameTime = typeof performance !== 'undefined' ? performance.now() : 0;
    void warmAllCanonicalKernels();
  }

  public async warmWasm60FpsKernel(): Promise<boolean> {
    return warmCanonicalKernel('pra_60fps_pacer');
  }

  public getTargetFPS(): number {
    return this.targetFPS;
  }

  public getFrameBudgetMs(fps: number = this.targetFPS): number {
    return 1000 / Math.max(1, fps);
  }

  /**
   * Vsync-tolerant 60 FPS gate so sub-millisecond rAF callback jitter (e.g. 16.4ms on a 60Hz panel)
   * never misses a vsync and collapses to 30 FPS.
   */
  public shouldStepFrame(currentTime: number, previousRenderTime: number, targetFPS: number = this.targetFPS): boolean {
    if (previousRenderTime <= 0) return true;
    const interval = 1000 / Math.max(1, targetFPS);
    const tolerance = Math.min(VisualEngineCore.VSYNC_JITTER_TOLERANCE_MS, interval * 0.12);
    return currentTime - previousRenderTime >= interval - tolerance;
  }

  /**
   * Advances phase-locked timestamp without accumulating vsync drift.
   */
  public advancePhaseTimestamp(currentTime: number, previousRenderTime: number, targetFPS: number = this.targetFPS): number {
    if (previousRenderTime <= 0) return currentTime;
    const interval = 1000 / Math.max(1, targetFPS);
    const elapsed = currentTime - previousRenderTime;
    if (elapsed > interval * 3) return currentTime;
    return currentTime - Math.max(0, elapsed - interval) * 0.25;
  }

  /**
   * Computes normalized frame step ratio at 60 FPS via compiled canonical WASM kernel when ready.
   */
  public computeWasmNormalizedFrameRatio(deltaMs: number, targetFPS: number = this.targetFPS): number {
    const budgetMs = 1000 / Math.max(1, targetFPS);
    return computeWasmFrameLoadPermille(deltaMs, budgetMs) / 1000;
  }

  /**
   * Computes a smoothed frame delta using an Exponential Moving Average (EMA) filter
   * combined with a 10-sample moving average window for jitter-free 60 FPS animation stepping,
   * and feeds real timing into the virtualized CPU WASM pacer & dispatch scheduler.
   */
  public computeSmoothDelta(currentTime: number, alpha: number = 0.25): number {
    const rawDelta = currentTime - this.lastFrameTime;
    this.lastFrameTime = currentTime;

    const clampedDelta = Math.min(Math.max(rawDelta, 1.0), 50.0);
    this.emaDelta = alpha * clampedDelta + (1.0 - alpha) * this.emaDelta;

    const len = this.deltaRing.length;
    if (this.deltaRingCount === len) {
      this.deltaRingSum -= this.deltaRing[this.deltaRingIndex];
    } else {
      this.deltaRingCount++;
    }
    this.deltaRing[this.deltaRingIndex] = clampedDelta;
    this.deltaRingSum += clampedDelta;
    this.deltaRingIndex = (this.deltaRingIndex + 1) % len;

    const windowAvg = this.deltaRingSum / this.deltaRingCount;
    const smoothed = 0.5 * windowAvg + 0.5 * this.emaDelta;
    cpu.recordFrameDeltaMs(smoothed, this.getFrameBudgetMs());
    return smoothed;
  }

  public getTelemetry(renderScale: number = 1.0): VisualEngineMetrics {
    const frameDeltaMs = Math.max(1, this.emaDelta);
    return {
      targetFPS: this.targetFPS,
      measuredFPS: Number(Math.min(240, 1000 / frameDeltaMs).toFixed(1)),
      frameDeltaMs: Number(frameDeltaMs.toFixed(3)),
      frameBudgetMs: Number(this.getFrameBudgetMs().toFixed(3)),
      renderScale,
      zeroSpikeSmoothing: true,
      wasmAccelerated: isKernelInstantiated('pra_60fps_pacer'),
    };
  }

  public calculateAdaptivePixelScale(containerWidth: number, targetWidth: number): number {
    if (targetWidth <= 0) return 1.0;
    const ratio = containerWidth / targetWidth;
    return Math.max(0.25, Math.min(16.0, ratio));
  }

  public calculateGoldenHarmonicDimensions(width: number): { width: number; height: number } {
    const height = width / VisualEngineCore.GOLDEN_RATIO;
    return { width, height };
  }

  public quantizeToGrid(value: number, quantum: number = 0.5): number {
    return Math.round(value / quantum) * quantum;
  }
}

export const VisualEngine = new VisualEngineCore(60);
