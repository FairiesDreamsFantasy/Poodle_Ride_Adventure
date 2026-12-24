/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Building_Blocks/Archways/index.tsx
 *
 * Canonical Building Blocks Archways SFX router (Archway Reverb resonance).
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';

export async function playArchwayReverb(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  volume: number = 0.4
) {
  const { ctx, sfxGain, reverbDelay, createPanner, currentReverbProfile } = context;
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);

  osc.type = 'sine';
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.exponentialRampToValueAtTime(330, now + 0.5);

  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

  osc.connect(gain);
  gain.connect(panner);
  const hasReverb = Boolean(currentReverbProfile && currentReverbProfile.gain > 0);
  if (hasReverb && reverbDelay) {
    panner.connect(reverbDelay);
  }
  panner.connect(sfxGain);

  osc.start(now);
  osc.stop(now + 0.8);
}
