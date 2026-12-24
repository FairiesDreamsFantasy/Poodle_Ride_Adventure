/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export function playPetSound(ctx: AudioContext, sfxGain: GainNode, createPanner: (x: number, y: number, z: number) => PannerNode, x: number, y: number, z: number, volumeMultiplier: number = 1.0) {
  const now = ctx.currentTime;
  const duration = 0.4;
  const noiseSlice = getPooledNoiseSlice(ctx, duration);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(400, now);
  filter.frequency.exponentialRampToValueAtTime(300, now + duration);
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.05 * volumeMultiplier, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  noise.start(ctx.currentTime, noiseSlice.offset, noiseSlice.duration);
  noise.stop(now + duration);
}
