/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Shared WeakMap-backed AudioBuffer White-Noise Pool.
 * Eliminates per-step/per-event AudioBuffer allocation and Math.random() PCM loops
 * while allowing GC cleanup when an AudioContext is disposed.
 */

const DEFAULT_POOL_SECONDS = 2.0;
const GOLDEN_RATIO_CONJUGATE = 0.618033988749895;

interface NoisePoolEntry {
  buffer: AudioBuffer;
  durationSec: number;
  phase: number;
}

const noisePoolByCtx = new WeakMap<AudioContext, NoisePoolEntry>();

function fillDeterministicNoise(buffer: AudioBuffer, seedInit: number = 0x517cc1b7): void {
  const data = buffer.getChannelData(0);
  let seed = seedInit | 0;
  for (let i = 0; i < data.length; i++) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    data[i] = (seed >>> 0) / 2147483648.0 - 1.0;
  }
}

export function getPooledNoiseBuffer(
  ctx: AudioContext,
  minDurationSec: number = DEFAULT_POOL_SECONDS
): AudioBuffer {
  const sampleRate = Math.max(8000, Math.round(ctx.sampleRate || 44100));
  const requestedSec = Math.max(DEFAULT_POOL_SECONDS, minDurationSec);
  const existing = noisePoolByCtx.get(ctx);
  if (existing && existing.durationSec >= requestedSec) {
    return existing.buffer;
  }

  const samples = Math.max(1024, Math.ceil(sampleRate * requestedSec));
  const buffer = ctx.createBuffer(1, samples, sampleRate);
  fillDeterministicNoise(buffer);
  noisePoolByCtx.set(ctx, {
    buffer,
    durationSec: samples / sampleRate,
    phase: existing?.phase ?? 0,
  });
  return buffer;
}

export function getPooledNoiseSlice(
  ctx: AudioContext,
  durationSec: number
): { buffer: AudioBuffer; offset: number; duration: number } {
  const safeDur = Math.max(0.01, durationSec);
  const buffer = getPooledNoiseBuffer(ctx, safeDur + 0.05);
  const entry = noisePoolByCtx.get(ctx)!;
  entry.phase = (entry.phase + 1) & 0xffff;
  const maxOffset = Math.max(0, entry.durationSec - safeDur - 0.01);
  const offset = maxOffset > 0 ? ((entry.phase * GOLDEN_RATIO_CONJUGATE) % 1) * maxOffset : 0;
  return { buffer, offset, duration: safeDur };
}
