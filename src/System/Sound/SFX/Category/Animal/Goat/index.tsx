/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SoundContext } from '@/src/System/Sound/SoundContext';
import { SurfaceResolverEngine } from '@/src/System/Engine/Resolver/Surface';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export async function playGoatMunch(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  for (let i = 0; i < 4; i++) {
    const time = now + i * 0.3;
    const slice = getPooledNoiseSlice(ctx, 0.08);

    const noise = ctx.createBufferSource();
    noise.buffer = slice.buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, time);
    filter.Q.setValueAtTime(2, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.04, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
    const panner = createPanner(x, y, z);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(panner);
    panner.connect(sfxGain);
    noise.onended = () => {
      try { noise.disconnect(); filter.disconnect(); gain.disconnect(); panner.disconnect(); } catch {}
    };
    noise.start(time, slice.offset, slice.duration);
  }
}

export async function playGoatSound(
  context: SoundContext,
  isLong: boolean = false,
  area: string = 'Foyer',
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const isOutdoor = SurfaceResolverEngine.resolveBlueprint(area).isOutdoor;
  if (!isOutdoor) return;

  const now = ctx.currentTime;
  const duration = isLong ? 1.5 : 0.6;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(250, now);
  osc.frequency.exponentialRampToValueAtTime(200, now + duration);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1000, now);
  filter.Q.setValueAtTime(5, now);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.1, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  osc.onended = () => {
    try { osc.disconnect(); filter.disconnect(); gain.disconnect(); panner.disconnect(); } catch {}
  };

  osc.start(now);
  osc.stop(now + duration);
}
