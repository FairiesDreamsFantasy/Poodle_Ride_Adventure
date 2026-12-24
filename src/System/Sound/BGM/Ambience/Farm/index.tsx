/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SoundContext } from '../../../SoundContext';
import { getPooledNoiseSlice } from '../../../Synths/NoiseBufferPool';

export const FarmAmbience = {
  async playAmbientFarm(context: SoundContext, x: number = 0, y: number = 0, z: number = 0) {
    const { ctx, sfxGain } = context;
    const now = ctx.currentTime;
    const duration = 5.0;
    const slice = getPooledNoiseSlice(ctx, duration);
    const noise = ctx.createBufferSource();
    noise.buffer = slice.buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, now);
    const gain = ctx.createGain();
    // 0.003 matches previous 0.03 gain * 0.1 PCM amplitude exactly
    gain.gain.setValueAtTime(0.003, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    noise.connect(filter); filter.connect(gain); gain.connect(sfxGain);
    noise.onended = () => {
      try { noise.disconnect(); filter.disconnect(); gain.disconnect(); } catch {}
    };
    noise.start(now, slice.offset, slice.duration);

    if (Math.random() > 0.5) {
        const chirp = ctx.createOscillator();
        const chirpGain = ctx.createGain();
        chirp.type = 'sine';
        chirp.frequency.setValueAtTime(2500, now);
        chirp.frequency.exponentialRampToValueAtTime(3500, now + 0.1);
        chirpGain.gain.setValueAtTime(0.02, now);
        chirpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        chirp.connect(chirpGain); chirpGain.connect(sfxGain);
        chirp.onended = () => {
          try { chirp.disconnect(); chirpGain.disconnect(); } catch {}
        };
        chirp.start(now); chirp.stop(now + 0.1);
    }
  }
};
