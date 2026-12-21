/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Abigail Marigold Kenyatta: Gallop Synthesizer
 * [PRESERVED ARTISTIC CRAFT: 300ms rhythm]
 */

import { SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';
import { playCarpetStep } from '@/src/System/Sound/Synths/CarpetAcoustics';

export function playAbigailGallop(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean,
  area: string
) {
  const now = ctx.currentTime;

  const playThump = (time: number, volume: number, freq: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, time + 0.08);
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
    osc.connect(gain);
    sfxConnector(gain, hasReverb);
    osc.start(time);
    osc.stop(time + 0.08);
  };

  const playGrassSwish = (time: number, volume: number) => {
    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const hpFilter = ctx.createBiquadFilter();
    hpFilter.type = 'highpass';
    hpFilter.frequency.setValueAtTime(900, time);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2000, time);
    filter.frequency.exponentialRampToValueAtTime(1200, time + 0.1);
    filter.Q.setValueAtTime(1.5, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume * 0.6, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    noise.connect(hpFilter);
    hpFilter.connect(filter);
    filter.connect(gain);
    sfxConnector(gain, hasReverb);
    noise.start(time);
  };

  if (surfaceType === 'hard') {
    playThump(now, 0.28, 62);
    playThump(now + 0.06, 0.33, 57);
    playThump(now + 0.15, 0.55, 52); 
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.24, 62, hasReverb, 0.075);
    playCarpetStep(ctx, sfxConnector, now + 0.06, 0.28, 57, hasReverb, 0.075);
    playCarpetStep(ctx, sfxConnector, now + 0.15, 0.44, 52, hasReverb, 0.085);
  } else {
    playGrassSwish(now, 0.65);
  }
}
