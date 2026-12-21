/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/UI_System/Feedback/index.tsx
 *
 * Canonical UI & Feedback SFX: Ascending/Custom Beeps, Interact/No-Interact,
 * Start, Squeak, Proximity Beep, and Rotation Tick.
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';

export async function playAscendingBeep(
  context: SoundContext,
  step: number,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);

  const freq = 440 + step * 40;
  osc.frequency.setValueAtTime(freq, now);
  osc.type = 'sine';

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.1, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);

  osc.start(now);
  osc.stop(now + 0.1);
}

export async function playCustomBeep(
  context: SoundContext,
  freq: number,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);

  osc.frequency.setValueAtTime(freq, now);
  osc.type = 'sine';

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.1, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);

  osc.start(now);
  osc.stop(now + 0.1);
}

export async function playInteractSound(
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

  osc.type = 'square';
  osc.frequency.setValueAtTime(600, now);
  osc.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);

  osc.start();
  osc.stop(now + 0.2);
}

export async function playNoInteractionSound(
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

  osc.type = 'square';
  osc.frequency.setValueAtTime(100, now);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.linearRampToValueAtTime(0, now + 0.1);

  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);

  osc.start();
  osc.stop(now + 0.1);
}

export async function playStartSound(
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
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.5);
  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);

  osc.start();
  osc.stop(now + 0.5);
}

export async function playSqueak(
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
  osc.frequency.setValueAtTime(800, now);
  osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);
  osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  osc.start();
  osc.stop(now + 0.1);
}

export async function playProximityBeep(
  context: SoundContext,
  distance: number,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const freq = 300 + (800 - distance) * 0.5;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  const volume = Math.max(0.01, ((800 - distance) / 800) * 0.2);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  osc.start();
  osc.stop(now + 0.1);
}

export async function playRotationTick(contextState: any, isMajor: boolean = false) {
  contextState.init();
  const { ctx, sfxGain } = contextState;
  if (!ctx || ctx.state === 'suspended') return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(isMajor ? 1200 : 800, ctx.currentTime);

  gain.gain.setValueAtTime(isMajor ? 0.08 : 0.03, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);

  osc.connect(gain);
  gain.connect(sfxGain);

  osc.start();
  osc.stop(ctx.currentTime + 0.04);
}
