/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Anninne-Amelia Rose Julisus: Lean Upright Synthesizer
 */

import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export function playReturnUprightSound(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  volumeMultiplier: number = 1.0
) {
  const now = ctx.currentTime;
  const duration = 0.2;
  const noiseSlice = getPooledNoiseSlice(ctx, duration);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(450, now);
  filter.frequency.exponentialRampToValueAtTime(650, now + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.04 * volumeMultiplier, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(createPanner(x, y, z)).connect(sfxGain);
  noise.start(ctx.currentTime, noiseSlice.offset, noiseSlice.duration);
}
