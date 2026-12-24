/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SoundContext } from '@/src/System/Sound/SoundContext';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export async function playRibbonGraspSound(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const slice = getPooledNoiseSlice(ctx, 0.15);
  const noise = ctx.createBufferSource();
  noise.buffer = slice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(2000, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.02, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  const panner = createPanner(x, y, z);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  noise.onended = () => {
    try { noise.disconnect(); filter.disconnect(); gain.disconnect(); panner.disconnect(); } catch {}
  };
  noise.start(now, slice.offset, slice.duration);
}
