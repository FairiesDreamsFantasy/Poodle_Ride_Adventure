/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SoundContext } from '@/src/System/Sound/SoundContext';

export async function playBulldogBark(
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

  osc.type = 'square';
  osc.frequency.setValueAtTime(100, now);
  osc.frequency.exponentialRampToValueAtTime(40, now + 0.2);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.4, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

  const panner = createPanner(x, y, z);
  const hasReverb = Boolean(currentReverbProfile && currentReverbProfile.gain > 0);
  connectSFX(panner, hasReverb);
  osc.connect(gain);
  gain.connect(panner);
  osc.onended = () => {
    try {
      osc.disconnect();
      gain.disconnect();
      panner.disconnect();
    } catch {}
  };

  osc.start(now);
  osc.stop(now + 0.2);
}
