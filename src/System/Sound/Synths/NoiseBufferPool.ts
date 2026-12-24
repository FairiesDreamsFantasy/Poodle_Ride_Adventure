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

const pinkNoisePoolByCtx = new WeakMap<AudioContext, NoisePoolEntry>();

function fillDeterministicPinkNoise(buffer: AudioBuffer, seedInit: number = 0x2f6e2b1): void {
  const output = buffer.getChannelData(0);
  let seed = seedInit | 0;
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < output.length; i++) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const white = (seed >>> 0) / 2147483648.0 - 1.0;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
}

export function getPooledPinkNoiseBuffer(
  ctx: AudioContext,
  minDurationSec: number = DEFAULT_POOL_SECONDS
): AudioBuffer {
  const sampleRate = Math.max(8000, Math.round(ctx.sampleRate || 44100));
  const requestedSec = Math.max(DEFAULT_POOL_SECONDS, minDurationSec);
  const existing = pinkNoisePoolByCtx.get(ctx);
  if (existing && existing.durationSec >= requestedSec) {
    return existing.buffer;
  }
  const samples = Math.max(1024, Math.ceil(sampleRate * requestedSec));
  const buffer = ctx.createBuffer(1, samples, sampleRate);
  fillDeterministicPinkNoise(buffer);
  pinkNoisePoolByCtx.set(ctx, {
    buffer,
    durationSec: samples / sampleRate,
    phase: existing?.phase ?? 0,
  });
  return buffer;
}

export function getPooledPinkNoiseSlice(
  ctx: AudioContext,
  durationSec: number
): { buffer: AudioBuffer; offset: number; duration: number } {
  const safeDur = Math.max(0.01, durationSec);
  const buffer = getPooledPinkNoiseBuffer(ctx, safeDur + 0.05);
  const entry = pinkNoisePoolByCtx.get(ctx)!;
  entry.phase = (entry.phase + 1) & 0xffff;
  const maxOffset = Math.max(0, entry.durationSec - safeDur - 0.01);
  const offset = maxOffset > 0 ? ((entry.phase * GOLDEN_RATIO_CONJUGATE) % 1) * maxOffset : 0;
  return { buffer, offset, duration: safeDur };
}
