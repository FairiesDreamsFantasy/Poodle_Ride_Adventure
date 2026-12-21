/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Abigail Marigold Kenyatta: Canter Synthesizer
 * Nimble Standardization "AA" 3-beat canter matching Abigail's 300ms gallop cadence.
 */

import { SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';
import { playCarpetStep } from '@/src/System/Sound/Synths/CarpetAcoustics';

export function playCanter(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;

  if (surfaceType === 'hard') {
    const playThump = (time: number, volume: number, freq: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.52, time + 0.085);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.085);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.085);
    };

    playThump(now, 0.26, 65);
    playThump(now + 0.16, 0.24, 61);
    playThump(now + 0.36, 0.30, 57);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.23, 63, hasReverb, 0.08);
    playCarpetStep(ctx, sfxConnector, now + 0.16, 0.20, 59, hasReverb, 0.08);
    playCarpetStep(ctx, sfxConnector, now + 0.36, 0.26, 55, hasReverb, 0.09);
  } else {
    const playSwish = (time: number, volume: number) => {
      const bufferSize = Math.floor(ctx.sampleRate * 0.13);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time);
    };
    playSwish(now, 0.35);
    playSwish(now + 0.16, 0.27);
    playSwish(now + 0.36, 0.32);
  }
}
