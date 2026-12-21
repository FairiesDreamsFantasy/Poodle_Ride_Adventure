/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Classic White Poodle (Classic Female Poodle): Movement Synthesizer
 * Preserves authentic classic female poodle 1-2-3 gallop (400ms) and gait rhythms
 * completely isolated from Babylonian characters (Olga-Olivia, Priscilla, Chloe).
 */

import { SynthSurfaceType } from '@/src/System/Engine/Science/Acoustics';
import { playCarpetStep } from '@/src/System/Sound/Synths/CarpetAcoustics';

function playClassicThump(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  time: number,
  volume: number,
  freq: number,
  duration: number,
  hasReverb: boolean
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, time);
  osc.frequency.exponentialRampToValueAtTime(Math.max(24, freq * 0.52), time + duration);
  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  osc.connect(gain);
  sfxConnector(gain, hasReverb);
  osc.start(time);
  osc.stop(time + duration);
}

function playClassicGrassSwish(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  time: number,
  volume: number,
  duration: number,
  hasReverb: boolean
) {
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1450, time);
  filter.frequency.exponentialRampToValueAtTime(920, time + duration);
  filter.Q.setValueAtTime(1.1, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(volume, time + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

  noise.connect(filter);
  filter.connect(gain);
  sfxConnector(gain, hasReverb);
  noise.start(time);
}

export function playClassicWhitePoodleGallop(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean,
  _area: string
) {
  const now = ctx.currentTime;
  // Classic Female Poodle 1-2-3 (400ms) Gallop Signature
  if (surfaceType === 'hard') {
    playClassicThump(ctx, sfxConnector, now, 0.26, 56, 0.095, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.08, 0.31, 52, 0.095, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.20, 0.50, 47, 0.11, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.22, 56, hasReverb, 0.09);
    playCarpetStep(ctx, sfxConnector, now + 0.08, 0.27, 52, hasReverb, 0.09);
    playCarpetStep(ctx, sfxConnector, now + 0.20, 0.42, 47, hasReverb, 0.10);
  } else {
    playClassicGrassSwish(ctx, sfxConnector, now, 0.34, 0.14, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.08, 0.38, 0.14, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.20, 0.52, 0.18, hasReverb);
  }
}

export function playClassicWhitePoodleCanter(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    playClassicThump(ctx, sfxConnector, now, 0.24, 58, 0.095, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.20, 0.21, 54, 0.095, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.45, 0.27, 50, 0.105, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.21, 56, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.20, 0.18, 52, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.45, 0.23, 48, hasReverb);
  } else {
    playClassicGrassSwish(ctx, sfxConnector, now, 0.30, 0.14, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.20, 0.24, 0.14, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.45, 0.29, 0.16, hasReverb);
  }
}

export function playClassicWhitePoodleTrot(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    playClassicThump(ctx, sfxConnector, now, 0.26, 64, 0.09, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.35, 0.23, 60, 0.09, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.22, 62, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.35, 0.19, 58, hasReverb);
  } else {
    playClassicGrassSwish(ctx, sfxConnector, now, 0.32, 0.14, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.35, 0.26, 0.14, hasReverb);
  }
}

export function playClassicWhitePoodleWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    playClassicThump(ctx, sfxConnector, now, 0.20, 49, 0.095, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.25, 0.24, 44, 0.095, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.17, 49, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.25, 0.21, 44, hasReverb);
  } else {
    playClassicGrassSwish(ctx, sfxConnector, now, 0.26, 0.14, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.25, 0.23, 0.14, hasReverb);
  }
}

export function playClassicWhitePoodleSlowWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    playClassicThump(ctx, sfxConnector, now, 0.18, 46, 0.11, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.40, 0.21, 42, 0.11, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.15, 46, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.40, 0.18, 42, hasReverb);
  } else {
    playClassicGrassSwish(ctx, sfxConnector, now, 0.22, 0.15, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.40, 0.20, 0.15, hasReverb);
  }
}

export function playClassicWhitePoodleVerySlowWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    playClassicThump(ctx, sfxConnector, now, 0.16, 43, 0.12, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.55, 0.18, 39, 0.12, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.13, 43, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.55, 0.15, 39, hasReverb);
  } else {
    playClassicGrassSwish(ctx, sfxConnector, now, 0.18, 0.16, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.55, 0.16, 0.16, hasReverb);
  }
}

export function playClassicWhitePoodleJumpSound(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 0.22);
  gain.gain.setValueAtTime(0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  osc.connect(gain);
  sfxConnector(gain, hasReverb);
  osc.start(now);
  osc.stop(now + 0.24);
}

export function playClassicWhitePoodleRunningJumpSound(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.30);
  gain.gain.setValueAtTime(0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
  osc.connect(gain);
  sfxConnector(gain, hasReverb);
  osc.start(now);
  osc.stop(now + 0.32);
}
