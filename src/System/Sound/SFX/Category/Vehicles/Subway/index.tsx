/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Vehicles/Subway/index.tsx
 *
 * Canonical Subway Vehicle SFX: Subway Pass (6s lowpass roar + 40Hz rumble)
 * and Subway Gate Pass chime.
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export async function playSubwayPass(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const duration = 6;
  const slice = getPooledNoiseSlice(ctx, duration);
  const noise = ctx.createBufferSource();
  noise.buffer = slice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(150, now);
  filter.frequency.exponentialRampToValueAtTime(80, now + duration);
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.4, now + duration * 0.4);
  gain.gain.linearRampToValueAtTime(0.4, now + duration * 0.6);
  gain.gain.linearRampToValueAtTime(0, now + duration);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  noise.onended = () => {
    try { noise.disconnect(); filter.disconnect(); gain.disconnect(); panner.disconnect(); } catch {}
  };
  noise.start(now, slice.offset, slice.duration);

  const rumble = ctx.createOscillator();
  const rumbleGain = ctx.createGain();
  rumble.type = 'sine';
  rumble.frequency.setValueAtTime(40, now);
  rumbleGain.gain.setValueAtTime(0, now);
  rumbleGain.gain.linearRampToValueAtTime(0.2, now + duration * 0.4);
  rumbleGain.gain.linearRampToValueAtTime(0, now + duration);
  rumble.connect(rumbleGain);
  rumbleGain.connect(panner);
  rumble.onended = () => {
    try { rumble.disconnect(); rumbleGain.disconnect(); } catch {}
  };
  rumble.start(now);
  rumble.stop(now + duration);
}

export async function playPassSound(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, now);
  osc.frequency.exponentialRampToValueAtTime(1320, now + 0.1);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  osc.onended = () => {
    try { osc.disconnect(); gain.disconnect(); panner.disconnect(); } catch {}
  };
  osc.start(now);
  osc.stop(now + 0.1);
}
