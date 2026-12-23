/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Objects_Items/Toys/index.tsx
 *
 * Canonical Interactive Toy SFX: Rocking Horse & Rocking Goat.
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';

export async function playRockingHorse(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, createPanner, connectSFX, currentReverbProfile } = context;
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.linearRampToValueAtTime(120, now + 0.2);
  osc.frequency.linearRampToValueAtTime(150, now + 0.4);
  filter.type = 'lowpass';
  filter.frequency.value = 800;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.3, now + 0.1);
  gain.gain.linearRampToValueAtTime(0, now + 0.4);
  const panner = createPanner(x, y, z);
  const hasReverb = Boolean(currentReverbProfile && currentReverbProfile.gain > 0);
  connectSFX(panner, hasReverb);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  osc.start(now);
  osc.stop(now + 0.4);
}

export async function playRockingGoat(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, createPanner, connectSFX, currentReverbProfile } = context;
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.linearRampToValueAtTime(140, now + 0.25);
  osc.frequency.linearRampToValueAtTime(180, now + 0.5);
  filter.type = 'lowpass';
  filter.frequency.value = 1000;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.25, now + 0.1);
  gain.gain.linearRampToValueAtTime(0, now + 0.5);
  const panner = createPanner(x, y, z);
  const hasReverb = Boolean(currentReverbProfile && currentReverbProfile.gain > 0);
  connectSFX(panner, hasReverb);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  osc.start(now);
  osc.stop(now + 0.5);
}
