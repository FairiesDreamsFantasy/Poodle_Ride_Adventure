/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Dymond Daisy Qin-Reynolds: Walk, Slow Walk & Very Slow Walk Synthesizer
 */

import { SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';
import { playCarpetStep } from '@/src/System/Sound/Synths/CarpetAcoustics';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

function playDymondStepPair(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean,
  offsetSec: number,
  freqA: number,
  freqB: number,
  volA: number,
  volB: number
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    const thump = (time: number, volume: number, freq: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, time + 0.11);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.11);
    };
    thump(now, volA, freqA);
    thump(now + offsetSec, volB, freqB);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, volA * 0.88, freqA, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + offsetSec, volB * 0.88, freqB, hasReverb);
  } else {
    const swish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.15);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1120, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    swish(now, volA * 1.25);
    swish(now + offsetSec, volB * 1.15);
  }
}

export function playPoodleWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  playDymondStepPair(ctx, sfxConnector, surfaceType, hasReverb, 0.25, 47, 42, 0.21, 0.25);
}

export function playSlowWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  playDymondStepPair(ctx, sfxConnector, surfaceType, hasReverb, 0.40, 45, 40, 0.19, 0.22);
}

export function playVerySlowWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  playDymondStepPair(ctx, sfxConnector, surfaceType, hasReverb, 0.55, 42, 38, 0.17, 0.19);
}
