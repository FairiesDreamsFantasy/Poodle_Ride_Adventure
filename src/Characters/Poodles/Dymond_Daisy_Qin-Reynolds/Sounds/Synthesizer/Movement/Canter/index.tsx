/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Dymond Daisy Qin-Reynolds: Canter Synthesizer
 * Warm peach-resonance 3-beat rocking canter matching Dymond's deeper gallop profile.
 */

import { SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';
import { playCarpetStep } from '@/src/System/Sound/Synths/CarpetAcoustics';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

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
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, time + 0.105);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.105);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.105);
    };

    playThump(now, 0.25, 56);
    playThump(now + 0.20, 0.22, 52);
    playThump(now + 0.45, 0.29, 48);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.22, 54, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.20, 0.19, 50, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.45, 0.25, 46, hasReverb);
  } else {
    const playSwish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.15);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1320, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    playSwish(now, 0.34);
    playSwish(now + 0.20, 0.25);
    playSwish(now + 0.45, 0.31);
  }
}
