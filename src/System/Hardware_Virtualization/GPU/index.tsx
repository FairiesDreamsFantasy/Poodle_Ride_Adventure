/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Hardware_Virtualization/GPU/index.tsx
 * 
 * Imprint: Fairies Dreams & Fantasy
 * Ultra-Scientific GPU Virtualization & Compute Subsystem.
 * 
 * Treats graphics processing units as tools for high-capacity, lag-free vintage 3D craftsmanship:
 * 1. Parallel compute shader dispatch emulator.
 * 2. Polygon rasterization throughput calculations (M-polys/sec).
 * 3. 3D spherical projection transform hardware acceleration telemetry.
 */

import {
  computeWasmScaledVectorProduct,
  warmCanonicalKernel,
} from '../../Polyglot/CanonicalKernelHub';

export interface GPUMetrics {
  status: string;
  coreCount: number;
  clockSpeed: string;
  fillRateMPixelsPerSec: number;
  triangleRateMTrianglesPerSec: number;
  memoryBandwidthGBps: number;
  webglSupported?: boolean;
  maxTextureSize?: number;
  processedVectorBatches?: number;
}

export class GPULogic {
  private static instance: GPULogic;
  private coreCount: number = 1048576; // Over one million virtual cores
  private clockSpeedGHz: number = 5.0;
  private memoryBandwidthGBps: number = 2048.0;
  private webglProbed: boolean = false;
  private webglSupported: boolean = false;
  private maxTextureSize: number = 4096;
  private rendererLabel: string = 'Software/2D Canvas';
  private processedVectorBatches: number = 0;
  private lastVectorChecksum: number = 0;

  private constructor() {
    void warmCanonicalKernel('pra_vector_physics');
  }

  public static getInstance(): GPULogic {
    if (!GPULogic.instance) {
      GPULogic.instance = new GPULogic();
    }
    return GPULogic.instance;
  }

  private ensureWebGLProbe(): void {
    if (this.webglProbed) return;
    this.webglProbed = true;
    if (typeof document === 'undefined') return;
    try {
      const probeCanvas = document.createElement('canvas');
      probeCanvas.width = 1;
      probeCanvas.height = 1;
      const gl = (probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl')) as WebGLRenderingContext | null;
      if (gl) {
        this.webglSupported = true;
        const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        if (typeof maxTex === 'number' && maxTex > 0) {
          this.maxTextureSize = maxTex;
        }
        const renderer = gl.getParameter(gl.RENDERER);
        if (typeof renderer === 'string' && renderer.length > 0) {
          this.rendererLabel = renderer;
        }
        // Explicitly release the temporary probe context so we never hold a WebGL context slot
        const loseCtx = gl.getExtension('WEBGL_lose_context');
        if (loseCtx) {
          loseCtx.loseContext();
        }
      }
    } catch {
      this.webglSupported = false;
    }
  }

  public getStatus(): string {
    this.ensureWebGLProbe();
    return `GPU Status: Virtualized with ${this.coreCount.toLocaleString()} cores (${this.rendererLabel}, maxTex ${this.maxTextureSize}px) operating at ${this.clockSpeedGHz.toFixed(1)} GHz.`;
  }

  /**
   * Executes quantized fixed-point 3D vector scaling via the canonical `pra_vector_physics` WASM kernel.
   */
  public processVectors(x: number = 0, y: number = 0, z: number = 0, scaleQ8: number = 256): number {
    const qx = Number.isFinite(x) ? Math.round(x * 16) : 0;
    const qy = Number.isFinite(y) ? Math.round(y * 16) : 0;
    const qz = Number.isFinite(z) ? Math.round(z * 16) : 0;
    const qs = Number.isFinite(scaleQ8) ? Math.round(scaleQ8) : 256;

    const sx = computeWasmScaledVectorProduct(qx, qs);
    const sy = computeWasmScaledVectorProduct(qy, qs);
    const sz = computeWasmScaledVectorProduct(qz, qs);

    this.processedVectorBatches++;
    this.lastVectorChecksum = (sx ^ sy ^ sz) | 0;
    return this.lastVectorChecksum;
  }

  /**
   * Calculates theoretical pixel fill rate in Megapixels/sec.
   */
  public calculatePixelFillRate(ropCount: number = 128): number {
    return Number((ropCount * this.clockSpeedGHz * 1000).toFixed(1));
  }

  /**
   * Calculates theoretical triangle rasterization rate in Million Triangles/sec.
   */
  public calculateTriangleRate(primitiveEngines: number = 8): number {
    return Number((primitiveEngines * this.clockSpeedGHz * 1000).toFixed(1));
  }

  public getTelemetry(): GPUMetrics {
    this.ensureWebGLProbe();
    return {
      status: this.getStatus(),
      coreCount: this.coreCount,
      clockSpeed: `${this.clockSpeedGHz.toFixed(1)} GHz`,
      fillRateMPixelsPerSec: this.calculatePixelFillRate(),
      triangleRateMTrianglesPerSec: this.calculateTriangleRate(),
      memoryBandwidthGBps: this.memoryBandwidthGBps,
      webglSupported: this.webglSupported,
      maxTextureSize: this.maxTextureSize,
      processedVectorBatches: this.processedVectorBatches,
    };
  }
}

export const gpu = GPULogic.getInstance();
