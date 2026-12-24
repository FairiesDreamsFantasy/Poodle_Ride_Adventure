/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Dymond Daisy Qin-Reynolds: Trot Synthesizer
 * Warm 2-beat steady trot calibrated to Dymond's acoustic resonance.
 */

import { SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';
import { playCarpetStep } from '@/src/System/Sound/Synths/CarpetAcoustics';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export function playTrot(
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
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, time + 0.1);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.1);
    };

    playThump(now, 0.27, 62);
    playThump(now + 0.35, 0.24, 58);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.23, 60, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.35, 0.20, 56, hasReverb);
  } else {
    const playSwish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.15);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1180, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    playSwish(now, 0.33);
    playSwish(now + 0.35, 0.27);
  }
}
