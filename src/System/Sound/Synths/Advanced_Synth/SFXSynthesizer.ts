/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/Synths/Advanced_Synth/SFXSynthesizer.ts
 *
 * Flat Advanced Yamaha FM SFX synthesizer module.
 * Preserves all existing Advanced Synth sounds "as is" while resolving hardcoded
 * reverb/echo branches via ReverbProfileAI and SynthSurfaceType acoustics.
 */

import { SynthSurfaceType } from '../I_Synth';
import { playCarpetStep, playCarpetSlide } from '../CarpetAcoustics';
import {
  playFMSoundNode,
  resolvePoodleFMProfile,
  SynthPannerFactory,
  SynthSfxConnector,
} from './FMCore';
import { resolveBarkCallParameters } from './ReverbAdapter';
import {
  UltraSFXEnhancer,
  UltraSFXEnhancerInstance,
} from '../../Ultra-Synthesizer/SFX/General';
import { SPATIAL_LISTENER_CENTER } from '../../Panner/General';

const ADV_NOISE_POOL_SEC = 0.5;
const advNoisePoolByCtx = new WeakMap<AudioContext, AudioBuffer>();
let advNoisePhase = 0;

function getAdvNoiseSlice(ctx: AudioContext, duration: number): { buffer: AudioBuffer; offset: number } {
  let buffer = advNoisePoolByCtx.get(ctx);
  if (!buffer) {
    const sampleRate = Math.max(8000, Math.round(ctx.sampleRate || 44100));
    const bufferSize = Math.max(1024, Math.floor(sampleRate * ADV_NOISE_POOL_SEC));
    buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 0x85ebca6b;
    for (let i = 0; i < bufferSize; i++) {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      data[i] = (seed >>> 0) / 2147483648.0 - 1.0;
    }
    advNoisePoolByCtx.set(ctx, buffer);
  }
  advNoisePhase = (advNoisePhase + 1) & 0xffff;
  const maxOffset = Math.max(0, ADV_NOISE_POOL_SEC - Math.max(0.05, duration) - 0.02);
  const offset = maxOffset > 0 ? ((advNoisePhase * 0.618033988749895) % 1) * maxOffset : 0;
  return { buffer, offset };
}

export { UltraSFXEnhancer, UltraSFXEnhancerInstance };

export function playCarpetFMStep(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  time: number,
  freq: number,
  duration: number,
  modRatio: number,
  modDepth: number,
  hasReverb: boolean,
  volScale: number = 0.65
): void {
  // Low-index damped FM body representing subfloor-coupled pile compression
  playFMSoundNode(
    ctx,
    pannerFactory,
    sfxConnector,
    time,
    Math.max(32, freq * 0.86),
    Math.min(0.16, duration),
    modRatio,
    modDepth * 0.24,
    hasReverb,
    volScale * 0.68
  );
  playCarpetStep(ctx, sfxConnector, time, 0.28 * volScale, freq, hasReverb, Math.min(0.11, duration * 0.6));
}

export function playGrassSwish(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  time: number,
  vol: number,
  hasReverb: boolean = false
): void {
  const { buffer, offset: noiseOffset } = getAdvNoiseSlice(ctx, 0.15);
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1500, time);
  filter.frequency.exponentialRampToValueAtTime(800, time + 0.1);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol * 0.5, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

  const [cx, cy, cz] = SPATIAL_LISTENER_CENTER;
  const panner = pannerFactory(cx, cy, cz);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  sfxConnector(panner, hasReverb);

  noise.start(time, noiseOffset, 0.16);
  noise.stop(time + 0.16);
}

export function playPoodleGallopSFX(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean,
  animal: string = 'Abigay Rose Kone'
): void {
  const now = ctx.currentTime;
  const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.68 : 0.6;
  const profile = resolvePoodleFMProfile(animal);
  const [t0, t1, t2] = profile.gallopOffsets;
  const [f0, f1, f2] = profile.gallopFreqs;
  const [d0, d1, d2] = profile.gallopDurations;
  const [m0, m1, m2] = profile.gallopModDepths;

  if (surfaceType === 'hard') {
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + t0, f0, d0, 1.4, m0 * volScale, hasReverb);
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + t1, f1, d1, 1.4, m1 * volScale, hasReverb);
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + t2, f2, d2, 1.4, m2 * volScale, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now + t0, f0, Math.min(0.14, d0 * 0.7), 1.4, m0 * 0.58, hasReverb, volScale * 0.72);
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now + t1, f1, Math.min(0.14, d1 * 0.7), 1.4, m1 * 0.60, hasReverb, volScale * 0.78);
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now + t2, f2, Math.min(0.16, d2 * 0.65), 1.4, m2 * 0.50, hasReverb, volScale);
  } else {
    playGrassSwish(ctx, pannerFactory, sfxConnector, now + t0, 0.28 * volScale, hasReverb);
    playGrassSwish(ctx, pannerFactory, sfxConnector, now + t2, 0.34 * volScale, hasReverb);
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + t0, f0, d0 * 0.75, 1.4, m0 * 0.6 * volScale, hasReverb);
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + t1, f1, d1 * 0.75, 1.4, m1 * 0.6 * volScale, hasReverb);
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + t2, f2, d2 * 0.80, 1.4, m2 * 0.6 * volScale, hasReverb);
  }
}

export function playPoodleWalkSFX(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean,
  animal: string = 'Abigay Rose Kone'
): void {
  const now = ctx.currentTime;
  const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.65 : 0.6;
  const profile = resolvePoodleFMProfile(animal);
  const [f0, f1] = profile.walkFreqs;
  const dt = profile.walkOffset;

  if (surfaceType === 'hard') {
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now, f0, 0.25, 1.2, 200 * volScale, hasReverb);
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + dt, f1, 0.25, 1.2, 250 * volScale, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now, f0, 0.14, 1.2, 120, hasReverb, volScale * 0.75);
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now + dt, f1, 0.14, 1.2, 140, hasReverb, volScale * 0.85);
  } else {
    playGrassSwish(ctx, pannerFactory, sfxConnector, now, 0.2 * volScale, hasReverb);
    playGrassSwish(ctx, pannerFactory, sfxConnector, now + dt, 0.25 * volScale, hasReverb);
  }
}

export function playPoodleSlowWalkSFX(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean,
  animal: string = 'Abigay Rose Kone'
): void {
  const now = ctx.currentTime;
  const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.65 : 0.6;
  const profile = resolvePoodleFMProfile(animal);
  const f0 = Math.max(36, profile.walkFreqs[0] - 2);
  const f1 = Math.max(34, profile.walkFreqs[1] - 2);
  const dt = profile.slowWalkOffset;

  if (surfaceType === 'hard') {
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now, f0, 0.35, 1.15, 180 * volScale, hasReverb);
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + dt, f1, 0.35, 1.15, 220 * volScale, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now, f0, 0.16, 1.15, 100, hasReverb, volScale * 0.72);
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now + dt, f1, 0.16, 1.15, 120, hasReverb, volScale * 0.80);
  } else {
    playGrassSwish(ctx, pannerFactory, sfxConnector, now, 0.18 * volScale, hasReverb);
    playGrassSwish(ctx, pannerFactory, sfxConnector, now + dt, 0.22 * volScale, hasReverb);
  }
}

export function playPoodleVerySlowWalkSFX(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean,
  animal: string = 'Abigay Rose Kone'
): void {
  const now = ctx.currentTime;
  const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.65 : 0.6;
  const profile = resolvePoodleFMProfile(animal);
  const f0 = Math.max(34, profile.walkFreqs[0] - 5);
  const f1 = Math.max(32, profile.walkFreqs[1] - 5);
  const dt = profile.verySlowWalkOffset;

  if (surfaceType === 'hard') {
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now, f0, 0.45, 1.1, 160 * volScale, hasReverb);
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + dt, f1, 0.45, 1.1, 200 * volScale, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now, f0, 0.16, 1.1, 90, hasReverb, volScale * 0.68);
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now + dt, f1, 0.16, 1.1, 110, hasReverb, volScale * 0.76);
  } else {
    playGrassSwish(ctx, pannerFactory, sfxConnector, now, 0.15 * volScale, hasReverb);
    playGrassSwish(ctx, pannerFactory, sfxConnector, now + dt, 0.18 * volScale, hasReverb);
  }
}

export function playPoodleCanterSFX(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean,
  animal: string = 'Abigay Rose Kone'
): void {
  const now = ctx.currentTime;
  const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.68 : 0.6;
  const profile = resolvePoodleFMProfile(animal);
  const [t0, t1, t2] = profile.canterOffsets;
  const [f0, f1, f2] = profile.canterFreqs;

  if (surfaceType === 'hard') {
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + t0, f0, 0.18, 1.6, 350 * volScale, hasReverb);
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + t1, f1, 0.18, 1.6, 280 * volScale, hasReverb);
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + t2, f2, 0.22, 1.6, 500 * volScale, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now + t0, f0, 0.13, 1.4, 200, hasReverb, volScale * 0.78);
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now + t1, f1, 0.13, 1.4, 160, hasReverb, volScale * 0.74);
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now + t2, f2, 0.15, 1.4, 240, hasReverb, volScale * 0.92);
  } else {
    playGrassSwish(ctx, pannerFactory, sfxConnector, now + t0, 0.25 * volScale, hasReverb);
    playGrassSwish(ctx, pannerFactory, sfxConnector, now + t1, 0.25 * volScale, hasReverb);
    playGrassSwish(ctx, pannerFactory, sfxConnector, now + t2, 0.35 * volScale, hasReverb);
  }
}

export function playPoodleTrotSFX(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean,
  animal: string = 'Abigay Rose Kone'
): void {
  const now = ctx.currentTime;
  const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.66 : 0.6;
  const profile = resolvePoodleFMProfile(animal);
  const [f0, f1] = profile.trotFreqs;
  const dt = profile.trotOffset;

  if (surfaceType === 'hard') {
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now, f0, 0.16, 1.3, 300 * volScale, hasReverb);
    playFMSoundNode(ctx, pannerFactory, sfxConnector, now + dt, f1, 0.16, 1.3, 300 * volScale, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now, f0, 0.12, 1.3, 160, hasReverb, volScale * 0.80);
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, now + dt, f1, 0.12, 1.3, 160, hasReverb, volScale * 0.80);
  } else {
    playGrassSwish(ctx, pannerFactory, sfxConnector, now, 0.25 * volScale, hasReverb);
    playGrassSwish(ctx, pannerFactory, sfxConnector, now + dt, 0.25 * volScale, hasReverb);
  }
}

export function playPoodleScootSFX(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
): void {
  const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.65 : 0.6;
  const now = ctx.currentTime;

  if (surfaceType === 'soft') {
    playGrassSwish(ctx, pannerFactory, sfxConnector, now, 0.4 * volScale, hasReverb);
    return;
  }

  if (surfaceType === 'carpet') {
    playCarpetSlide(ctx, sfxConnector, now, 0.36, hasReverb);
    return;
  }

  // Quick FM slidey scoot
  playFMSoundNode(ctx, pannerFactory, sfxConnector, now, 150, 0.15, 0.8, 400 * volScale, hasReverb);

  // Filtered noise slide component (pooled buffer — zero per-scoot allocation)
  const { buffer: noiseBuffer, offset: slideOffset } = getAdvNoiseSlice(ctx, 0.15);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1500, now);
  filter.frequency.exponentialRampToValueAtTime(800, now + 0.15);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.05 * volScale, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  noise.connect(filter);
  filter.connect(gain);
  const [cx, cy, cz] = SPATIAL_LISTENER_CENTER;
  const panner = pannerFactory(cx, cy, cz);
  gain.connect(panner);
  sfxConnector(panner, hasReverb);
  noise.start(now, slideOffset, 0.16);
  noise.stop(now + 0.16);
}

export function playRunningJumpSFX(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
): void {
  const now = ctx.currentTime;
  const volScale = surfaceType === 'hard' ? 1.0 : 0.7;

  // Shimmering FM Whoosh (Yamaha dual-operator ramp)
  const carrier = ctx.createOscillator();
  const carrierGain = ctx.createGain();
  const modulator = ctx.createOscillator();
  const modulatorGain = ctx.createGain();
  const panner = pannerFactory(0, 0, 0);

  carrier.frequency.setValueAtTime(100, now);
  carrier.frequency.exponentialRampToValueAtTime(800, now + 0.4);

  modulator.frequency.setValueAtTime(250, now);
  modulatorGain.gain.setValueAtTime(1000, now);
  modulatorGain.gain.exponentialRampToValueAtTime(1, now + 0.4);

  modulator.connect(modulatorGain);
  modulatorGain.connect(carrier.frequency);
  carrier.connect(carrierGain);
  carrierGain.connect(panner);
  sfxConnector(panner, hasReverb);

  carrierGain.gain.setValueAtTime(0.2 * volScale, now);
  carrierGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  modulator.start(now);
  carrier.start(now);
  modulator.stop(now + 0.4);
  carrier.stop(now + 0.4);
}

export function playJumpSFX(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
): void {
  const volScale = surfaceType === 'hard' ? 1.0 : 0.7;
  // Classic Yamaha FM bell-like jump (Euler harmonic ratio: 2.71828)
  playFMSoundNode(ctx, pannerFactory, sfxConnector, ctx.currentTime, 200, 0.6, 2.71828, 500 * volScale, hasReverb);
}

export function playPoodleThumpSFX(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
): void {
  const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.68 : 0.6;
  if (surfaceType === 'soft') {
    playGrassSwish(ctx, pannerFactory, sfxConnector, ctx.currentTime, 0.4 * volScale, hasReverb);
    return;
  }
  if (surfaceType === 'carpet') {
    playCarpetFMStep(ctx, pannerFactory, sfxConnector, ctx.currentTime, 44, 0.16, 0.5, 220, hasReverb, volScale * 0.9);
    return;
  }
  // Solid Yamaha FM impact
  playFMSoundNode(ctx, pannerFactory, sfxConnector, ctx.currentTime, 45, 0.25, 0.5, 800 * volScale, hasReverb);
}

export function playElegantBarkSFX(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  hasReverb: boolean,
  area: string,
  disableInternalEcho?: boolean | string,
  animal: string = 'Abigay Rose Kone'
): void {
  const now = ctx.currentTime;
  const resolved = resolveBarkCallParameters(area, hasReverb, disableInternalEcho, animal);
  const basePitch = resolvePoodleFMProfile(resolved.animal).barkBasePitch;

  // Authentic Yamaha FM Elegant Bark: resonant bell-yip with frequency modulation.
  // Post-bark synthetic echoes are omitted so scientific room reverb profiles govern reflections cleanly.
  playFMSoundNode(ctx, pannerFactory, sfxConnector, now, basePitch, 0.12, 1.5, 600, resolved.hasReverb);
  playFMSoundNode(ctx, pannerFactory, sfxConnector, now + 0.015, basePitch * 0.94, 0.10, 1.5, 450, resolved.hasReverb);
}
