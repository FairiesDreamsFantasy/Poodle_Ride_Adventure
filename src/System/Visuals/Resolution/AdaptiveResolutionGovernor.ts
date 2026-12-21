/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * AdaptiveResolutionGovernor.ts
 * Closed-loop dynamic resolution scaling (DRS) governor using exponential moving average (EMA)
 * frame-time telemetry with hysteresis damping to prevent tier oscillation.
 */

import {
  ORDERED_RESOLUTION_TIERS,
  type ResolutionTierId,
  getAdjacentResolutionTier,
} from './ResolutionTierRegistry';

export interface GovernorConfig {
  targetFrameTimeMs: number;
  minTier: ResolutionTierId;
  maxTier: ResolutionTierId;
  emaAlpha: number;
  upscaleHeadroomRatio: number;
  downscaleThresholdRatio: number;
  cooldownFrames: number;
}

export interface GovernorTelemetry {
  currentTier: ResolutionTierId;
  smoothedFrameTimeMs: number;
  targetFrameTimeMs: number;
  framesSinceLastSwitch: number;
  lastAction: 'hold' | 'step_up' | 'step_down';
}

export const DEFAULT_GOVERNOR_CONFIG: GovernorConfig = {
  targetFrameTimeMs: 1000 / 60,
  minTier: 'SD',
  maxTier: '4K',
  emaAlpha: 0.15,
  upscaleHeadroomRatio: 0.72,
  downscaleThresholdRatio: 1.12,
  cooldownFrames: 45,
};

export class AdaptiveResolutionGovernor {
  private readonly config: GovernorConfig;
  private currentTier: ResolutionTierId;
  private smoothedFrameTimeMs: number;
  private framesSinceLastSwitch = 0;
  private lastAction: 'hold' | 'step_up' | 'step_down' = 'hold';

  constructor(initialTier: ResolutionTierId = 'HD', config: Partial<GovernorConfig> = {}) {
    this.config = { ...DEFAULT_GOVERNOR_CONFIG, ...config };
    this.currentTier = initialTier;
    this.smoothedFrameTimeMs = this.config.targetFrameTimeMs;
  }

  public recordFrame(frameDurationMs: number): GovernorTelemetry {
    const clampedMs = Math.max(0.5, Math.min(250, frameDurationMs));
    this.smoothedFrameTimeMs =
      this.config.emaAlpha * clampedMs +
      (1 - this.config.emaAlpha) * this.smoothedFrameTimeMs;
    this.framesSinceLastSwitch++;
    this.lastAction = 'hold';

    if (this.framesSinceLastSwitch >= this.config.cooldownFrames) {
      const minIdx = ORDERED_RESOLUTION_TIERS.indexOf(this.config.minTier);
      const maxIdx = ORDERED_RESOLUTION_TIERS.indexOf(this.config.maxTier);
      const curIdx = ORDERED_RESOLUTION_TIERS.indexOf(this.currentTier);

      if (
        this.smoothedFrameTimeMs >
          this.config.targetFrameTimeMs * this.config.downscaleThresholdRatio &&
        curIdx > minIdx
      ) {
        this.currentTier = getAdjacentResolutionTier(this.currentTier, -1);
        this.framesSinceLastSwitch = 0;
        this.lastAction = 'step_down';
      } else if (
        this.smoothedFrameTimeMs <
          this.config.targetFrameTimeMs * this.config.upscaleHeadroomRatio &&
        curIdx < maxIdx
      ) {
        this.currentTier = getAdjacentResolutionTier(this.currentTier, 1);
        this.framesSinceLastSwitch = 0;
        this.lastAction = 'step_up';
      }
    }

    return this.getTelemetry();
  }

  public getTelemetry(): GovernorTelemetry {
    return {
      currentTier: this.currentTier,
      smoothedFrameTimeMs: Number(this.smoothedFrameTimeMs.toFixed(3)),
      targetFrameTimeMs: Number(this.config.targetFrameTimeMs.toFixed(3)),
      framesSinceLastSwitch: this.framesSinceLastSwitch,
      lastAction: this.lastAction,
    };
  }

  public setTier(tier: ResolutionTierId): void {
    this.currentTier = tier;
    this.framesSinceLastSwitch = 0;
    this.lastAction = 'hold';
  }
}
