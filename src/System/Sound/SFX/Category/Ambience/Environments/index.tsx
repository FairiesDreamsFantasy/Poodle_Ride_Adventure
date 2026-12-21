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

export async function playAmbientFarm(
  context: SoundContext,
  _x: number = 0,
  _y: number = 0,
  _z: number = 0
) {
  const { ctx, sfxGain } = context;
  const now = ctx.currentTime;
  const duration = 5.0;
  const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseBuffer.length; i++) {
    output[i] = (Math.random() * 2 - 1) * 0.1;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1000, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.03, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(sfxGain);
  noise.start();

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
    chirp.start();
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
  const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseBuffer.length; i++) {
    output[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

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

  noise.start();
  noise.stop(now + 2);
}
