/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SoundContext } from '@/src/System/Sound/SoundContext';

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

  const noise = ctx.createBufferSource();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  const bufferSize = ctx.sampleRate * 1.5;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noise.buffer = buffer;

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

  noise.start(now);
  noise.stop(now + 1.5);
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

  const noise = ctx.createBufferSource();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  const bufferSize = ctx.sampleRate * 0.8;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noise.buffer = buffer;

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1500, now);
  filter.frequency.linearRampToValueAtTime(400, now + 0.6);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.7, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(panner);

  noise.start(now);
  noise.stop(now + 0.8);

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
