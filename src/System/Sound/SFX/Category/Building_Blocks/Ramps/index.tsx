/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Building_Blocks/Ramps/index.tsx
 *
 * Canonical Building Blocks Ramps SFX router (Ascend, Descend, Ramp Step Beeps).
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';

export async function playRampAscend(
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
  osc.frequency.setValueAtTime(300, now);
  osc.frequency.exponentialRampToValueAtTime(450, now + 0.15);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);

  osc.start();
  osc.stop(now + 0.15);
}

export async function playRampDescend(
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
  osc.frequency.setValueAtTime(450, now);
  osc.frequency.exponentialRampToValueAtTime(300, now + 0.15);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);

  osc.start();
  osc.stop(now + 0.15);
}

export async function playRampBeep(
  context: SoundContext,
  step: number,
  isDescending: boolean = false,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);

  const baseFreq = isDescending ? 880 : 440;
  const freqStep = 110;
  const freq = isDescending
    ? baseFreq - (step - 1) * freqStep
    : baseFreq + (step - 1) * freqStep;

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);

  osc.start();
  osc.stop(now + 0.1);
}
