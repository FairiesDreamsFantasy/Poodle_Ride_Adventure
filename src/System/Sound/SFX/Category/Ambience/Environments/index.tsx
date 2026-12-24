/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Ambience/Environments/index.tsx
 *
 * Canonical Environment Ambience SFX: Farm & Street ambient layers.
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export async function playAmbientFarm(
  context: SoundContext,
  _x: number = 0,
  _y: number = 0,
  _z: number = 0
) {
  const { ctx, sfxGain } = context;
  const now = ctx.currentTime;
  const duration = 5.0;
  const slice = getPooledNoiseSlice(ctx, duration);
  const noise = ctx.createBufferSource();
  noise.buffer = slice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1000, now);
  const gain = ctx.createGain();
  // 0.003 matches prior 0.03 gain * 0.1 PCM amplitude
  gain.gain.setValueAtTime(0.003, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(sfxGain);
  noise.onended = () => {
    try { noise.disconnect(); filter.disconnect(); gain.disconnect(); } catch {}
  };
  noise.start(now, slice.offset, slice.duration);

  if (Math.random() > 0.5) {
    const chirp = ctx.createOscillator();
    const chirpGain = ctx.createGain();
    chirp.type = 'sine';
    chirp.frequency.setValueAtTime(2500, now);
    chirp.frequency.exponentialRampToValueAtTime(3500, now + 0.1);
    chirpGain.gain.setValueAtTime(0.02, now);
    chirpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    chirp.connect(chirpGain);
    chirpGain.connect(sfxGain);
    chirp.onended = () => {
      try { chirp.disconnect(); chirpGain.disconnect(); } catch {}
    };
    chirp.start(now);
    chirp.stop(now + 0.1);
  }
}

export async function playAmbientStreet(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  volume: number = 0.055,
  filterFreq: number = 400
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const slice = getPooledNoiseSlice(ctx, 2.0);

  const noise = ctx.createBufferSource();
  noise.buffer = slice.buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, now);

  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);

  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 2);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  noise.onended = () => {
    try {
      noise.disconnect();
      filter.disconnect();
      gain.disconnect();
      panner.disconnect();
    } catch {}
  };

  noise.start(now, slice.offset, slice.duration);
}
