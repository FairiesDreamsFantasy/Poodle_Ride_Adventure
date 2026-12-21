/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Abigay Rose Kone: Walking Synthesizer
 */

export * from '@/src/Characters/Poodles/Abigay_Rose_Kone/Sounds/Synthesizer/Movement/Walk/Slow';
export * from '@/src/Characters/Poodles/Abigay_Rose_Kone/Sounds/Synthesizer/Movement/Walk/VerySlow';

import { SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';
import { playCarpetStep } from '@/src/System/Sound/Synths/CarpetAcoustics';

/**
 * Standard Nyhabinghi Walk
 */
export function playNyhabinghiWalk(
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
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.1);
    };

    playThump(now, 0.2, 50);
    playThump(now + 0.25, 0.25, 45);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.18, 50, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.25, 0.22, 45, hasReverb);
  } else {
    const playSwish = (time: number, volume: number) => {
      const bufferSize = ctx.sampleRate * 0.15;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time);
    };
    playSwish(now, 0.3);
    playSwish(now + 0.25, 0.25);
  }
}
