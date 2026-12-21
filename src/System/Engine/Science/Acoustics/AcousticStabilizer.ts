/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * AcousticStabilizer — Computer-Science & IEEE 754 Numerical Stabilization Kernel
 * Prevents Web Audio subnormal CPU stalls, GC allocation spikes, parameter zipper noise,
 * unstable biquad poles, and polyphonic clipping bursts.
 */

export interface SlewChannelState {
  value: number;
  lastUpdateSec: number;
}

export class AcousticRingBuffer {
  private readonly data: Float64Array;
  private writeIndex = 0;
  private readIndex = 0;
  private count = 0;

  constructor(public readonly capacity: number = 1024) {
    const safeCap = Math.max(8, Math.floor(capacity));
    this.data = new Float64Array(safeCap);
  }

  public push(sample: number): boolean {
    const clean = AcousticStabilizer.flushDenormal(AcousticStabilizer.sanitizeFinite(sample, 0));
    if (this.count >= this.data.length) {
      this.readIndex = (this.readIndex + 1) % this.data.length;
      this.count--;
    }
    this.data[this.writeIndex] = clean;
    this.writeIndex = (this.writeIndex + 1) % this.data.length;
    this.count++;
    return true;
  }

  public pop(): number | null {
    if (this.count === 0) return null;
    const val = this.data[this.readIndex];
    this.readIndex = (this.readIndex + 1) % this.data.length;
    this.count--;
    return val;
  }

  public computeRmsEnergy(): number {
    if (this.count === 0) return 0;
    let sumSq = 0;
    for (let i = 0; i < this.count; i++) {
      const idx = (this.readIndex + i) % this.data.length;
      const s = this.data[idx];
      sumSq += s * s;
    }
    return Math.sqrt(sumSq / this.count);
  }

  public clear(): void {
    this.data.fill(0);
    this.writeIndex = 0;
    this.readIndex = 0;
    this.count = 0;
  }
}

export class AcousticStabilizer {
  public static readonly DENORMAL_THRESHOLD = 1e-18;
  public static readonly MIN_EXP_GAIN = 1e-4;

  public static sanitizeFinite(value: number, fallback: number = 0): number {
    return Number.isFinite(value) ? value : fallback;
  }

  public static clampFinite(value: number, min: number, max: number, fallback: number): number {
    if (!Number.isFinite(value)) return fallback;
    if (value < min) return min;
    if (value > max) return max;
    return value;
  }

  public static flushDenormal(value: number): number {
    if (!Number.isFinite(value) || Math.abs(value) < this.DENORMAL_THRESHOLD) {
      return 0;
    }
    return value;
  }

  public static clampNyquistFrequency(freqHz: number, sampleRate: number = 48000): number {
    const nyquistLimit = Math.max(4000, sampleRate * 0.45);
    return this.clampFinite(freqHz, 18.0, nyquistLimit, 440.0);
  }

  public static normalizePolyphonicGain(requestedGain: number, activeVoices: number): number {
    const safeGain = this.clampFinite(requestedGain, 0, 2.0, 0.25);
    const voices = Math.max(1, Math.floor(this.sanitizeFinite(activeVoices, 1)));
    const scaled = safeGain / Math.sqrt(voices);
    return this.applySoftKneeLimiter(scaled);
  }

  public static applySoftKneeLimiter(sample: number, threshold: number = 0.85, ceiling: number = 0.98): number {
    const s = this.sanitizeFinite(sample, 0);
    const absS = Math.abs(s);
    if (absS <= threshold) return s;
    const sign = s < 0 ? -1 : 1;
    const excess = absS - threshold;
    const headroom = Math.max(0.01, ceiling - threshold);
    const compressed = threshold + headroom * Math.tanh(excess / headroom);
    return sign * compressed;
  }

  public static slewRateLimit(
    state: SlewChannelState,
    targetValue: number,
    nowSec: number,
    tauSeconds: number = 0.015
  ): number {
    const target = this.sanitizeFinite(targetValue, state.value);
    const dt = Math.max(0, this.sanitizeFinite(nowSec - state.lastUpdateSec, 0.016));
    const tau = Math.max(0.001, tauSeconds);
    const alpha = 1.0 - Math.exp(-dt / tau);
    state.value = this.flushDenormal(state.value + (target - state.value) * alpha);
    state.lastUpdateSec = nowSec;
    return state.value;
  }
}
