/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Anninne-Amelia Rose Julisus: Running Jump Synthesizer
 */

import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export function playRunningJumpSound(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  hasReverb: boolean
) {
  const now = ctx.currentTime;

  // 1. Tonal Sweep
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(100, now);
  osc.frequency.exponentialRampToValueAtTime(400, now + 0.3);
  oscGain.gain.setValueAtTime(0.3, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  osc.connect(oscGain);
  sfxConnector(oscGain, hasReverb);
  osc.start(now);
  osc.stop(now + 0.4);

  // 2. Air / Wind Noise Sweep
  const noiseSlice = getPooledNoiseSlice(ctx, 0.4);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(800, now);
  filter.frequency.exponentialRampToValueAtTime(1500, now + 0.3);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.1, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  noise.connect(filter);
  filter.connect(noiseGain);
  sfxConnector(noiseGain, hasReverb);
  noise.start(now, noiseSlice.offset, noiseSlice.duration);
  noise.stop(now + 0.4);
}
