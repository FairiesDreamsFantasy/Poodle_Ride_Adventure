/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { SoundContext } from '@/src/System/Sound/SoundContext';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export async function playThump(
  context: SoundContext,
  time: number,
  x: number,
  y: number,
  z: number
) {
  const { ctx, sfxGain, createPanner } = context;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(60, time);
  osc.frequency.exponentialRampToValueAtTime(20, time + 0.1);
  gain.gain.setValueAtTime(0.2, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  osc.onended = () => {
    try { osc.disconnect(); gain.disconnect(); panner.disconnect(); } catch {}
  };
  osc.start(time);
  osc.stop(time + 0.1);
}

export async function playRabbitGrunt(context: SoundContext) {
  const { ctx, sfxGain } = context;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(100, now + 0.2);
  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  osc.connect(gain);
  gain.connect(sfxGain);
  osc.onended = () => {
    try { osc.disconnect(); gain.disconnect(); } catch {}
  };
  osc.start(now);
  osc.stop(now + 0.2);
}

export async function playRabbitJumpSound(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(300, now + 0.2);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  osc.onended = () => {
    try { osc.disconnect(); gain.disconnect(); panner.disconnect(); } catch {}
  };
  osc.start(now);
  osc.stop(now + 0.2);

  const tOsc = ctx.createOscillator();
  const tGain = ctx.createGain();
  const tPanner = createPanner(x, y, z);
  tOsc.type = 'triangle';
  tOsc.frequency.setValueAtTime(60, now);
  tOsc.frequency.exponentialRampToValueAtTime(20, now + 0.1);
  tGain.gain.setValueAtTime(0.2, now);
  tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  tOsc.connect(tGain);
  tGain.connect(tPanner);
  tPanner.connect(sfxGain);
  tOsc.onended = () => {
    try { tOsc.disconnect(); tGain.disconnect(); tPanner.disconnect(); } catch {}
  };
  tOsc.start(now);
  tOsc.stop(now + 0.1);
}

export async function playRabbitMoveSound(
  contextState: any,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain } = contextState;
  const now = ctx.currentTime;
  for (let i = 0; i < 2; i++) {
    const time = now + i * 0.15;
    if (typeof contextState.playThump === 'function') {
      contextState.playThump(time, x, y, z);
    } else {
      await playThump(contextState, time, x, y, z);
    }

    const duration = 0.05;
    const slice = getPooledNoiseSlice(ctx, duration);
    const noise = ctx.createBufferSource();
    noise.buffer = slice.buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1000, time);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.02, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + duration);
    noise.connect(filter);
    filter.connect(g);
    g.connect(sfxGain);
    noise.onended = () => {
      try { noise.disconnect(); filter.disconnect(); g.disconnect(); } catch {}
    };
    noise.start(time, slice.offset, slice.duration);
  }
}

export async function playRabbitPurrSound(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const duration = 0.5;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(40, now);
  for (let i = 0; i < 10; i++) {
    const t = now + (i / 10) * duration;
    gain.gain.setValueAtTime(0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.03);
  }
  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  osc.start(now);
  osc.stop(now + duration);
}

export async function playRabbitCluckingSound(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  count: number = 5
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  for (let i = 0; i < count; i++) {
    const time = now + i * 0.15;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = createPanner(x, y, z);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(100, time + 0.05);
    gain.gain.setValueAtTime(0.05, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    osc.connect(gain);
    gain.connect(panner);
    panner.connect(sfxGain);
    osc.start(time);
    osc.stop(time + 0.05);
  }
}
