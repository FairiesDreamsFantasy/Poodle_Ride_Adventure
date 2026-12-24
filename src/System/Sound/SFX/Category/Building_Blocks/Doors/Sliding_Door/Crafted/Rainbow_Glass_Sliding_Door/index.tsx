/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SoundContext } from '@/src/System/Sound/SoundContext';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

/**
 * Rainbow Glass Sliding Door
 * Material: Solid Steel Doors with Windows (Steel_Glass)
 */
export const playRainbowGlassSlidingDoorOpenAction = async (
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) => {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const panner = createPanner(x, y, z);

  const slice = getPooledNoiseSlice(ctx, 1.5);
  const noise = ctx.createBufferSource();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  noise.buffer = slice.buffer;

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(800, now);
  filter.frequency.linearRampToValueAtTime(1500, now + 1.2);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.7, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 1.5);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  noise.onended = () => {
    try { noise.disconnect(); filter.disconnect(); gain.disconnect(); panner.disconnect(); } catch {}
  };

  noise.start(now, slice.offset, slice.duration);
};

export const playRainbowGlassSlidingDoorCloseAction = async (
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) => {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const panner = createPanner(x, y, z);

  const slice = getPooledNoiseSlice(ctx, 0.8);
  const noise = ctx.createBufferSource();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  noise.buffer = slice.buffer;

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1500, now);
  filter.frequency.linearRampToValueAtTime(400, now + 0.6);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.7, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  noise.onended = () => {
    try { noise.disconnect(); filter.disconnect(); gain.disconnect(); } catch {}
  };

  noise.start(now, slice.offset, slice.duration);

  const impact = ctx.createOscillator();
  const impactGain = ctx.createGain();

  impact.type = 'triangle';
  impact.frequency.setValueAtTime(100, now + 0.7);

  impactGain.gain.setValueAtTime(0, now + 0.7);
  impactGain.gain.linearRampToValueAtTime(0.4, now + 0.75);
  impactGain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);

  impact.connect(impactGain);
  impactGain.connect(panner);

  panner.connect(sfxGain);
  impact.onended = () => {
    try { impact.disconnect(); impactGain.disconnect(); panner.disconnect(); } catch {}
  };

  impact.start(now + 0.7);
  impact.stop(now + 0.9);
};

export const playRainbowGlassSlidingDoorOpen = async (
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) => {
  await playRainbowGlassSlidingDoorOpenAction(context, x, y, z);
};

export const playRainbowGlassSlidingDoorClose = async (
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) => {
  await playRainbowGlassSlidingDoorCloseAction(context, x, y, z);
};
