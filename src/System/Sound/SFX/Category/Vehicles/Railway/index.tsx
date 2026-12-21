/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Vehicles/Railway/index.tsx
 *
 * Canonical Railway Rumble SFX.
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';

export async function playRailwayRumble(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const duration = 3.0;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(40, now);
  osc.frequency.exponentialRampToValueAtTime(35, now + duration);
  gain.gain.setValueAtTime(0.02, now);
  gain.gain.linearRampToValueAtTime(0.03, now + duration / 2);
  gain.gain.linearRampToValueAtTime(0.01, now + duration);
  osc.connect(gain);
  gain.connect(createPanner(x, y, z)).connect(sfxGain);
  osc.start();
  osc.stop(now + duration);
}
