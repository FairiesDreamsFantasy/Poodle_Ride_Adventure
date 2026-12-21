/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SoundContext } from '@/src/System/Sound/SoundContext';

export async function playPointEarned(
  context: SoundContext,
  _x: number = 0,
  _y: number = 0,
  _z: number = 0
) {
  const { ctx, sfxGain } = context;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(880, now);
  osc.frequency.exponentialRampToValueAtTime(1760, now + 0.1);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  osc.connect(gain);
  gain.connect(sfxGain);
  osc.start(now);
  osc.stop(now + 0.2);
}

export async function playPointDing(
  context: SoundContext,
  count: number = 1,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const gPitch = 392.0;
  for (let i = 0; i < count; i++) {
    const time = now + i * 0.2;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = createPanner(x, y, z);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(gPitch, time);
    gain.gain.setValueAtTime(0.2, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
    osc.connect(gain);
    gain.connect(panner);
    panner.connect(sfxGain);
    osc.start(time);
    osc.stop(time + 0.3);
  }
}
