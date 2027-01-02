/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Hardware_Virtualization/HDMI_Card/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Purely Functional Display Scanout & Audio/Video Bandwidth Calculator.
 *
 * Computes real display link data-rate (Gbps) for the active canvas backing store,
 * monitors active color depth, and tracks real transmitted video/audio packet counts.
 */

export interface HDMICardMetrics {
  status: string;
  activeWidth: number;
  activeHeight: number;
  activeRefreshHz: number;
  activeBitsPerPixel: number;
  activeBandwidthGbps: number;
  videoFramesTransmitted: number;
  audioPacketsTransmitted: number;
}

export class HDMICardLogic {
  private static instance: HDMICardLogic;
  private activeWidth: number = 1280;
  private activeHeight: number = 720;
  private activeRefreshHz: number = 60;
  private activeBitsPerPixel: number = 24;
  private activeBandwidthGbps: number = 1.66;
  private videoFramesTransmitted: number = 0;
  private audioPacketsTransmitted: number = 0;

  private constructor() {
    this.syncDisplayDimensions();
  }

  public static getInstance(): HDMICardLogic {
    if (!HDMICardLogic.instance) {
      HDMICardLogic.instance = new HDMICardLogic();
    }
    return HDMICardLogic.instance;
  }

  private syncDisplayDimensions(): void {
    if (typeof window === 'undefined' || !window.screen) return;
    const dpr = window.devicePixelRatio || 1;
    this.activeWidth = Math.max(1, Math.round((window.screen.width || 1280) * dpr));
    this.activeHeight = Math.max(1, Math.round((window.screen.height || 720) * dpr));
    this.activeBitsPerPixel = window.screen.colorDepth >= 30 ? 30 : 24;
    this.activeBandwidthGbps = this.calculateRequiredBandwidthGbps(
      this.activeWidth,
      this.activeHeight,
      this.activeRefreshHz,
      this.activeBitsPerPixel
    );
  }

  public getStatus(): string {
    return `Display Link Tool: ${this.activeWidth}x${this.activeHeight} @ ${this.activeRefreshHz}Hz (${this.activeBandwidthGbps} Gbps, ${this.activeBitsPerPixel}bpp).`;
  }

  public transmitSignal(
    type: 'Video' | 'Audio',
    width?: number,
    height?: number,
    refreshRateHz: number = 60
  ): void {
    if (type === 'Video') {
      this.videoFramesTransmitted++;
      const safeRefresh = Number.isFinite(refreshRateHz) && refreshRateHz > 0 ? Math.round(refreshRateHz) : 60;
      if (
        typeof width === 'number' &&
        typeof height === 'number' &&
        width > 0 &&
        height > 0 &&
        (width !== this.activeWidth || height !== this.activeHeight || safeRefresh !== this.activeRefreshHz)
      ) {
        this.activeWidth = Math.round(width);
        this.activeHeight = Math.round(height);
        this.activeRefreshHz = safeRefresh;
        this.activeBandwidthGbps = this.calculateRequiredBandwidthGbps(
          this.activeWidth,
          this.activeHeight,
          this.activeRefreshHz,
          this.activeBitsPerPixel
        );
      }
    } else {
      this.audioPacketsTransmitted++;
    }
  }

  /**
   * Calculates required transmission bandwidth in Gbps given resolution, color depth, and refresh rate.
   */
  public calculateRequiredBandwidthGbps(
    width: number,
    height: number,
    refreshRateHz: number = 60,
    bitsPerPixel: number = 24
  ): number {
    const totalBitsPerSec = width * height * refreshRateHz * bitsPerPixel * 1.12;
    return Number((totalBitsPerSec / 1e9).toFixed(2));
  }

  public getTelemetry(): HDMICardMetrics {
    return {
      status: this.getStatus(),
      activeWidth: this.activeWidth,
      activeHeight: this.activeHeight,
      activeRefreshHz: this.activeRefreshHz,
      activeBitsPerPixel: this.activeBitsPerPixel,
      activeBandwidthGbps: this.activeBandwidthGbps,
      videoFramesTransmitted: this.videoFramesTransmitted,
      audioPacketsTransmitted: this.audioPacketsTransmitted,
    };
  }
}

export const hdmiCard = HDMICardLogic.getInstance();
