/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SoundContext } from '@/src/System/Sound/SoundContext';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export async function playPageTurn(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const slice = getPooledNoiseSlice(ctx, 0.2);
  const source = ctx.createBufferSource();
  source.buffer = slice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2000, now);
  filter.frequency.exponentialRampToValueAtTime(100, now + 0.2);
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);
  gain.gain.setValueAtTime(0.05, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  source.onended = () => {
    try { source.disconnect(); filter.disconnect(); gain.disconnect(); panner.disconnect(); } catch {}
  };
  source.start(now, slice.offset, slice.duration);
}
