/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SoundContext } from '../../../SoundContext';
import { getPooledNoiseSlice } from '../../../Synths/NoiseBufferPool';

export const StreetsAmbience = {
  async playAmbientStreet(context: SoundContext, x: number = 0, y: number = 0, z: number = 0, volume: number = 0.055, filterFreq: number = 400) {
    const { ctx, sfxGain, createPanner } = context;
    const now = ctx.currentTime;
    const slice = getPooledNoiseSlice(ctx, 2.0);
    
    const noise = ctx.createBufferSource();
    noise.buffer = slice.buffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    
    const gain = ctx.createGain();
    const panner = createPanner(x, y, z);
    
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(panner);
    panner.connect(sfxGain);

    noise.onended = () => {
      try {
        noise.disconnect();
        filter.disconnect();
        gain.disconnect();
        panner.disconnect();
      } catch {}
    };
    
    noise.start(now, slice.offset, slice.duration);
  }
};
