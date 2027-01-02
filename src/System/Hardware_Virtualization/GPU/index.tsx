/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Hardware_Virtualization/GPU/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Purely Functional GPU Capability & Backing-Store Safety Governor.
 *
 * Replaces vanity core/clock claims with real host graphics probing and math:
 * 1. Probes actual WebGL availability, MAX_TEXTURE_SIZE, and renderer identification once,
 *    immediately releasing the temporary probe context so zero WebGL slots are held.
 * 2. Computes safe maximum canvas backing-store dimensions (`clampBackingStoreDimensions`)
 *    so SD, HD, and UHD procedural framebuffers never exceed hardware texture limits.
 * 3. Runs fixed-point vector scaling through the canonical `pra_vector_physics` WASM kernel.
 */

import {
  computeWasmScaledVectorProduct,
  warmCanonicalKernel,
} from '../../Polyglot/CanonicalKernelHub';

export interface GPUMetrics {
  status: string;
  rendererLabel: string;
  webglSupported: boolean;
  maxTextureSize: number;
  safeMaxBackingEdge: number;
  processedVectorBatches: number;
}

export class GPULogic {
  private static instance: GPULogic;
  private webglProbed: boolean = false;
  private webglSupported: boolean = false;
  private maxTextureSize: number = 4096;
  private rendererLabel: string = '2D Canvas Rasterizer';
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
        if (typeof maxTex === 'number' && Number.isFinite(maxTex) && maxTex >= 1024) {
          this.maxTextureSize = maxTex;
        }
        const renderer = gl.getParameter(gl.RENDERER);
        if (typeof renderer === 'string' && renderer.length > 0) {
          this.rendererLabel = renderer;
        }
        const loseCtx = gl.getExtension('WEBGL_lose_context');
        if (loseCtx) {
          loseCtx.loseContext();
        }
      }
    } catch {
      this.webglSupported = false;
    }
  }

  /**
   * Returns a conservative safe backing-store edge cap grounded in real hardware texture limits.
   */
  public getSafeMaxBackingEdge(): number {
    this.ensureWebGLProbe();
    return Math.min(this.maxTextureSize, 4096);
  }

  /**
   * Clamps requested backing-store dimensions proportionally to fit within host hardware texture limits.
   */
  public clampBackingStoreDimensions(
    width: number,
    height: number
  ): { width: number; height: number; clamped: boolean } {
    const safeEdge = this.getSafeMaxBackingEdge();
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const largest = Math.max(w, h);
    if (largest <= safeEdge) {
      return { width: w, height: h, clamped: false };
    }
    const factor = safeEdge / largest;
    return {
      width: Math.max(1, Math.round(w * factor)),
      height: Math.max(1, Math.round(h * factor)),
      clamped: true,
    };
  }

  public getStatus(): string {
    this.ensureWebGLProbe();
    return `GPU Tool: ${this.rendererLabel} (WebGL: ${this.webglSupported ? 'yes' : 'no'}, maxTex: ${this.maxTextureSize}px, safeCap: ${this.getSafeMaxBackingEdge()}px).`;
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

  public getTelemetry(): GPUMetrics {
    this.ensureWebGLProbe();
    return {
      status: this.getStatus(),
      rendererLabel: this.rendererLabel,
      webglSupported: this.webglSupported,
      maxTextureSize: this.maxTextureSize,
      safeMaxBackingEdge: this.getSafeMaxBackingEdge(),
      processedVectorBatches: this.processedVectorBatches,
    };
  }
}

export const gpu = GPULogic.getInstance();
