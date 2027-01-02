/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Hardware_Virtualization/Video_Card/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Purely Functional Video Framebuffer & Scanout Timing Subsystem.
 *
 * Measures actual display capabilities, active backing-store dimensions, pixel clock (MHz),
 * and rolling frame-delta EMA to supply real adaptive DPR guidance without fake VRAM claims.
 */

export interface VideoCardMetrics {
  status: string;
  activeWidth: number;
  activeHeight: number;
  pixelClockMHz: number;
  framebufferMB: number;
  colorDepthBits: number;
  hdrSupport: boolean;
  framesRendered: number;
  avgFrameDeltaMs: number;
  recommendedDPRScale: number;
}

export class VideoCardLogic {
  private static instance: VideoCardLogic;
  private pixelClockMHz: number = 148.5;
  private colorDepthBits: number = 8;
  private hdrSupport: boolean = false;
  private framesRendered: number = 0;
  private avgFrameDeltaMs: number = 1000 / 60;
  private lastWidth: number = 1280;
  private lastHeight: number = 720;

  private constructor() {
    this.syncDisplayCapabilities();
  }

  public static getInstance(): VideoCardLogic {
    if (!VideoCardLogic.instance) {
      VideoCardLogic.instance = new VideoCardLogic();
    }
    return VideoCardLogic.instance;
  }

  private syncDisplayCapabilities(): void {
    if (typeof window === 'undefined' || !window.screen) return;
    const screenDepth = window.screen.colorDepth || 24;
    this.colorDepthBits = screenDepth >= 30 ? 10 : 8;
    this.hdrSupport =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(dynamic-range: high)').matches
        : this.colorDepthBits >= 10;
    const dpr = window.devicePixelRatio || 1;
    this.lastWidth = Math.max(1, Math.round((window.screen.width || 1280) * dpr));
    this.lastHeight = Math.max(1, Math.round((window.screen.height || 720) * dpr));
    this.pixelClockMHz = this.calculatePixelClockMHz(this.lastWidth, this.lastHeight, 60);
  }

  public getStatus(): string {
    const fbMB = this.calculateFramebufferMB(this.lastWidth, this.lastHeight);
    return `Video Tool: ${this.lastWidth}x${this.lastHeight} (${fbMB}MB double-buffer, ${this.pixelClockMHz.toFixed(1)} MHz, ${this.colorDepthBits}-bit).`;
  }

  public renderFrame(frameDeltaMs?: number, width?: number, height?: number, refreshRateHz: number = 60): void {
    this.framesRendered++;
    if (typeof frameDeltaMs === 'number' && Number.isFinite(frameDeltaMs) && frameDeltaMs > 0) {
      const clamped = Math.min(Math.max(frameDeltaMs, 1.0), 100.0);
      this.avgFrameDeltaMs = 0.15 * clamped + 0.85 * this.avgFrameDeltaMs;
    }
    if (
      typeof width === 'number' &&
      typeof height === 'number' &&
      width > 0 &&
      height > 0 &&
      (width !== this.lastWidth || height !== this.lastHeight)
    ) {
      this.lastWidth = Math.round(width);
      this.lastHeight = Math.round(height);
      this.pixelClockMHz = this.calculatePixelClockMHz(this.lastWidth, this.lastHeight, refreshRateHz);
    }
  }

  /**
   * Returns a conservative adaptive DPR multiplier when sustained frame times exceed the 60 FPS budget.
   */
  public getRecommendedDPRScale(): number {
    if (this.avgFrameDeltaMs <= 18.5) return 1.0;
    if (this.avgFrameDeltaMs <= 24.0) return 0.85;
    return 0.75;
  }

  /**
   * Computes real RGBA double-buffer footprint in MB for the active backing store.
   */
  public calculateFramebufferMB(width: number, height: number, buffers: number = 2): number {
    return Number(((Math.max(1, width) * Math.max(1, height) * 4 * buffers) / (1024 * 1024)).toFixed(2));
  }

  /**
   * Calculates required pixel clock frequency in MHz for a given resolution and refresh rate (CVT-RB blanking).
   */
  public calculatePixelClockMHz(
    width: number,
    height: number,
    refreshRateHz: number = 60,
    blankingFactor: number = 1.12
  ): number {
    const totalPixels = width * height * blankingFactor;
    return Number(((totalPixels * refreshRateHz) / 1e6).toFixed(2));
  }

  public getTelemetry(): VideoCardMetrics {
    return {
      status: this.getStatus(),
      activeWidth: this.lastWidth,
      activeHeight: this.lastHeight,
      pixelClockMHz: this.pixelClockMHz,
      framebufferMB: this.calculateFramebufferMB(this.lastWidth, this.lastHeight),
      colorDepthBits: this.colorDepthBits,
      hdrSupport: this.hdrSupport,
      framesRendered: this.framesRendered,
      avgFrameDeltaMs: Number(this.avgFrameDeltaMs.toFixed(3)),
      recommendedDPRScale: this.getRecommendedDPRScale(),
    };
  }
}

export const videoCard = VideoCardLogic.getInstance();
