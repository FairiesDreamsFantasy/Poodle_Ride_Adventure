/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Hardware_Virtualization/Sound_Card/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Purely Functional Web Audio DSP Calibration & Spatial Gain Tool.
 *
 * Synchronizes directly to the host AudioContext sample rate and base latency,
 * routes gain calibration through the compiled `pra_audio_gain` WASM kernel,
 * and computes exact equal-power azimuth/elevation panning gains.
 */

import {
  computeWasmAudioGain,
  warmCanonicalKernel,
} from '../../Polyglot/CanonicalKernelHub';

export interface SoundCardMetrics {
  status: string;
  sampleRateHz: number;
  nyquistHz: number;
  bitDepth: number;
  theoreticalDynamicRangeDb: number;
  hrtfSpatialEnabled: boolean;
  baseLatencyMs: number;
  processedFrames: number;
}

export class SoundCardLogic {
  private static instance: SoundCardLogic;
  private sampleRate: number = 48000;
  private readonly bitDepth: number = 32; // IEEE-754 32-bit float Web Audio graph
  private baseLatencyMs: number = 10.0;
  private processedFrames: number = 0;
  private lastCalibratedGain: number = 1.0;

  private constructor() {
    void warmCanonicalKernel('pra_audio_gain');
  }

  public static getInstance(): SoundCardLogic {
    if (!SoundCardLogic.instance) {
      SoundCardLogic.instance = new SoundCardLogic();
    }
    return SoundCardLogic.instance;
  }

  /**
   * Synchronizes sound parameters to the live Web Audio AudioContext.
   */
  public syncAudioContext(ctx: AudioContext | null | undefined): void {
    if (!ctx) return;
    if (typeof ctx.sampleRate === 'number' && Number.isFinite(ctx.sampleRate) && ctx.sampleRate > 0) {
      this.sampleRate = Math.round(ctx.sampleRate);
    }
    const rawLatency = (ctx as unknown as { baseLatency?: number }).baseLatency;
    if (typeof rawLatency === 'number' && Number.isFinite(rawLatency) && rawLatency >= 0) {
      this.baseLatencyMs = Number((rawLatency * 1000).toFixed(2));
    }
  }

  /**
   * Clamps any requested biquad/oscillator frequency safely below the active Nyquist limit (0.45 * Fs).
   */
  public clampSafeFilterHz(freqHz: number, minHz: number = 20): number {
    const safeCeiling = Math.max(minHz + 10, this.sampleRate * 0.45);
    const val = Number.isFinite(freqHz) ? freqHz : minHz;
    return Math.min(safeCeiling, Math.max(minHz, val));
  }

  public getStatus(): string {
    return `Audio Tool: ${this.bitDepth}-bit float / ${(this.sampleRate / 1000).toFixed(1)}kHz (${this.baseLatencyMs}ms latency, Nyquist ${(this.sampleRate / 2000).toFixed(1)}kHz).`;
  }

  /**
   * Calibrates an audio level against a gain multiplier using the compiled `pra_audio_gain` WASM kernel.
   */
  public processAudioStream(level: number = 1.0, gain: number = 1.0): number {
    const calibrated = computeWasmAudioGain(level, gain);
    this.processedFrames++;
    this.lastCalibratedGain = calibrated;
    return calibrated;
  }

  public getLastCalibratedGain(): number {
    return this.lastCalibratedGain;
  }

  /**
   * Calculates IEEE-754 / PCM theoretical dynamic range in dB (6.02 * bits + 1.76 dB).
   */
  public calculateTheoreticalDynamicRangeDb(bits: number = this.bitDepth): number {
    return Number((6.02 * bits + 1.76).toFixed(2));
  }

  /**
   * Computes equal-power azimuth (-180..+180 deg) and elevation (-90..+90 deg) stereo gains.
   */
  public computeHRTFPanningGains(azimuthDeg: number, elevationDeg: number): { leftGain: number; rightGain: number } {
    const clampedAz = Math.max(-90, Math.min(90, azimuthDeg));
    const rad = (clampedAz * Math.PI) / 180.0;
    const leftGain = Math.cos((rad + Math.PI / 2) / 2);
    const rightGain = Math.sin((rad + Math.PI / 2) / 2);
    const elevationScale = Math.max(0.25, Math.cos((elevationDeg * Math.PI) / 180.0));
    return {
      leftGain: Number((leftGain * elevationScale).toFixed(3)),
      rightGain: Number((rightGain * elevationScale).toFixed(3)),
    };
  }

  public getTelemetry(): SoundCardMetrics {
    return {
      status: this.getStatus(),
      sampleRateHz: this.sampleRate,
      nyquistHz: Math.round(this.sampleRate / 2),
      bitDepth: this.bitDepth,
      theoreticalDynamicRangeDb: this.calculateTheoreticalDynamicRangeDb(this.bitDepth),
      hrtfSpatialEnabled: true,
      baseLatencyMs: this.baseLatencyMs,
      processedFrames: this.processedFrames,
    };
  }
}

export const soundCard = SoundCardLogic.getInstance();
