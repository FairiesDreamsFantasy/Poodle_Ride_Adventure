/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export function playCollarGraspSound(ctx: AudioContext, sfxGain: GainNode, createPanner: (x: number, y: number, z: number) => PannerNode, x: number, y: number, z: number, volumeMultiplier: number = 1.0) {
  const now = ctx.currentTime;
  const noiseSlice = getPooledNoiseSlice(ctx, 0.1);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(1000, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.05 * volumeMultiplier, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(createPanner(x, y, z)).connect(sfxGain);
  noise.start(ctx.currentTime, noiseSlice.offset, noiseSlice.duration);
}
