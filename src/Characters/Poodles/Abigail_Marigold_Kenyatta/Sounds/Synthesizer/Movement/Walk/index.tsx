/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Sounds/Synthesizer/Movement/Walk/Slow';
export * from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Sounds/Synthesizer/Movement/Walk/VerySlow';
import { SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';
import { playCarpetStep } from '@/src/System/Sound/Synths/CarpetAcoustics';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export function playPoodleWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    const thump = (time: number, volume: number, freq: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.52, time + 0.09);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.09);
    };
    thump(now, 0.22, 54);
    thump(now + 0.22, 0.26, 49);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.19, 54, hasReverb, 0.08);
    playCarpetStep(ctx, sfxConnector, now + 0.22, 0.23, 49, hasReverb, 0.08);
  } else {
    const swish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.13);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1450, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    swish(now, 0.29);
    swish(now + 0.22, 0.25);
  }
}
