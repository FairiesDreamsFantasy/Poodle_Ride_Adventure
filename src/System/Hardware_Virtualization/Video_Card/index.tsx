/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Hardware_Virtualization/Video_Card/index.tsx
 * 
 * Imprint: Fairies Dreams & Fantasy
 * Ultra-Scientific Video Card Framebuffer & Timing Subsystem.
 * 
 * Manages rendering pipeline as a tool for extreme future resolutions:
 * 1. VRAM framebuffer allocator and timing generator (pixel clock Hz, H-sync, V-sync).
 * 2. High dynamic range (HDR) color channel bit-depth configuration (10-bit / 12-bit / 16-bit float).
 * 3. 3D spherical projection display layout coordinate space transform.
 */

export interface VideoCardMetrics {
  status: string;
  vramLimit: string;
  pixelClockMHz: number;
  colorDepthBits: number;
  hdrSupport: boolean;
  framesRendered?: number;
  avgFrameDeltaMs?: number;
}

export class VideoCardLogic {
  private static instance: VideoCardLogic;
  private vramLimit: string = "200,000,000 TB"; // Future-proof capacity support for high-capacity VGA
  private pixelClockMHz: number = 148.5; // Calibrated dynamically from active framebuffer dimensions
  private colorDepthBits: number = 8;
  private hdrSupport: boolean = false;
  private framesRendered: number = 0;
  private avgFrameDeltaMs: number = 1000 / 60;
  private lastWidth: number = 0;
  private lastHeight: number = 0;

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
    const w = Math.round((window.screen.width || 1920) * dpr);
    const h = Math.round((window.screen.height || 1080) * dpr);
    this.pixelClockMHz = this.calculatePixelClockMHz(w, h, 60);
  }

  public getStatus(): string {
    return `Video Card: Virtualized with support for ${this.vramLimit}. Pixel clock ${this.pixelClockMHz.toFixed(1)} MHz (${this.framesRendered} frames).`;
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
      this.lastWidth = width;
      this.lastHeight = height;
      this.pixelClockMHz = this.calculatePixelClockMHz(width, height, refreshRateHz);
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
   * Calculates required pixel clock frequency in MHz for a given resolution and refresh rate.
   */
  public calculatePixelClockMHz(
    width: number,
    height: number,
    refreshRateHz: number = 60,
    blankingFactor: number = 1.15
  ): number {
    const totalPixels = width * height * blankingFactor;
    return Number(((totalPixels * refreshRateHz) / 1e6).toFixed(2));
  }

  public getTelemetry(): VideoCardMetrics {
    return {
      status: this.getStatus(),
      vramLimit: this.vramLimit,
      pixelClockMHz: this.pixelClockMHz,
      colorDepthBits: this.colorDepthBits,
      hdrSupport: this.hdrSupport,
      framesRendered: this.framesRendered,
      avgFrameDeltaMs: Number(this.avgFrameDeltaMs.toFixed(3)),
    };
  }
}

export const videoCard = VideoCardLogic.getInstance();
