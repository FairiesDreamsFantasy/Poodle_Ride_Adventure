/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Characters/Poodles/Olga-Olivia_Jospehs/Sounds/Movement/index.tsx
 *
 * Olga-Olivia Jospehs — Real-World Set Gait System & Everyday Paw Step Audio.
 *
 * SCIENTIFIC MANDATE:
 * - Olga-Olivia does NOT use the crafted 16-unit 6-gait system, 300ms/400ms
 *   1-2-3 gallop rhythms, Nyhabinghi slow-walk rhythms, ClassicSynth, or AdvancedSynth.
 * - Uses her own fixed 4-tier Set Gait System modeled after an ordinary real-world
 *   medium poodle: Ordinary_Stroll, Ordinary_Walk, Ordinary_Trot, Ordinary_Bound.
 */

import type { OlgaSurfaceKind } from '../Jump';

export type OlgaSetGaitId =
  | 'Ordinary_Stroll'
  | 'Ordinary_Walk'
  | 'Ordinary_Trot'
  | 'Ordinary_Bound';

export interface OlgaSetGaitProfile {
  id: OlgaSetGaitId;
  label: string;
  stepUnits: number;
  cooldownMs: number;
  pawTapOffsetsSec: number[];
  volumeScale: number;
  clawClickGain: number;
  bobFrequencyHz: number;
  bobAmplitudePx: number;
}

export const OLGA_SET_GAIT_PROFILES: Record<OlgaSetGaitId, OlgaSetGaitProfile> = {
  Ordinary_Stroll: {
    id: 'Ordinary_Stroll',
    label: 'Ordinary Stroll',
    stepUnits: 2.0,
    cooldownMs: 420,
    pawTapOffsetsSec: [0, 0.14],
    volumeScale: 0.48,
    clawClickGain: 0.14,
    bobFrequencyHz: 2.1,
    bobAmplitudePx: 3.0,
  },
  Ordinary_Walk: {
    id: 'Ordinary_Walk',
    label: 'Ordinary Walk',
    stepUnits: 3.5,
    cooldownMs: 310,
    pawTapOffsetsSec: [0, 0.095],
    volumeScale: 0.65,
    clawClickGain: 0.2,
    bobFrequencyHz: 3.0,
    bobAmplitudePx: 4.5,
  },
  Ordinary_Trot: {
    id: 'Ordinary_Trot',
    label: 'Ordinary Trot',
    stepUnits: 6.0,
    cooldownMs: 225,
    pawTapOffsetsSec: [0, 0.072],
    volumeScale: 0.82,
    clawClickGain: 0.26,
    bobFrequencyHz: 4.3,
    bobAmplitudePx: 6.5,
  },
  Ordinary_Bound: {
    id: 'Ordinary_Bound',
    label: 'Ordinary Bound',
    stepUnits: 7.5,
    cooldownMs: 185,
    // Uneven real-world everyday bound (2 quick front paws + trailing hind pair), NOT 1-2-3 gallop
    pawTapOffsetsSec: [0, 0.042, 0.118],
    volumeScale: 0.96,
    clawClickGain: 0.32,
    bobFrequencyHz: 5.4,
    bobAmplitudePx: 8.5,
  },
};

/**
 * Deterministically maps any movement mode string onto Olga-Olivia's fixed Set Gait System.
 */
export function resolveOlgaSetGait(movementMode: string): OlgaSetGaitProfile {
  switch (movementMode) {
    case 'Very Slow Walk':
    case 'Slow Walk':
      return OLGA_SET_GAIT_PROFILES.Ordinary_Stroll;
    case 'Walk':
      return OLGA_SET_GAIT_PROFILES.Ordinary_Walk;
    case 'Trot':
      return OLGA_SET_GAIT_PROFILES.Ordinary_Trot;
    case 'Canter':
    case 'Gallop':
      return OLGA_SET_GAIT_PROFILES.Ordinary_Bound;
    default:
      return OLGA_SET_GAIT_PROFILES.Ordinary_Walk;
  }
}

function playSingleRealWorldPawStep(
  ctx: AudioContext,
  destination: AudioNode,
  startTime: number,
  surface: OlgaSurfaceKind,
  volumeScale: number,
  clawClickGain: number
): void {
  const jitter = 0.94 + Math.random() * 0.12;

  // 1. Soft paw pad impact
  const padOsc = ctx.createOscillator();
  padOsc.type = 'sine';
  const baseFreq = surface === 'hard' ? 128 : surface === 'carpet' ? 84 : 96;
  padOsc.frequency.setValueAtTime(baseFreq * jitter, startTime);
  padOsc.frequency.exponentialRampToValueAtTime(42, startTime + 0.055);

  const padGain = ctx.createGain();
  const padAmp = (surface === 'hard' ? 0.22 : surface === 'carpet' ? 0.18 : 0.16) * volumeScale;
  padGain.gain.setValueAtTime(0.001, startTime);
  padGain.gain.linearRampToValueAtTime(padAmp, startTime + 0.006);
  padGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.06);

  padOsc.connect(padGain);
  padGain.connect(destination);
  padOsc.start(startTime);
  padOsc.stop(startTime + 0.065);

  // 2. Surface texture: subtle real-world dog nail click on hard floors, brush on carpet/grass
  const texDur = surface === 'hard' ? 0.018 : surface === 'carpet' ? 0.055 : 0.07;
  const texLen = Math.max(1, Math.floor(ctx.sampleRate * texDur));
  const texBuf = ctx.createBuffer(1, texLen, ctx.sampleRate);
  const texData = texBuf.getChannelData(0);
  for (let i = 0; i < texLen; i++) {
    const env = Math.pow(1 - i / texLen, surface === 'hard' ? 2.4 : 1.3);
    texData[i] = (Math.random() * 2 - 1) * env;
  }

  const texSrc = ctx.createBufferSource();
  texSrc.buffer = texBuf;

  const filter = ctx.createBiquadFilter();
  if (surface === 'hard') {
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3400 * jitter, startTime);
    filter.Q.setValueAtTime(2.6, startTime);
  } else if (surface === 'carpet') {
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(750 * jitter, startTime);
  } else {
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400 * jitter, startTime);
    filter.Q.setValueAtTime(0.95, startTime);
  }

  const texGain = ctx.createGain();
  const texAmp =
    surface === 'hard'
      ? clawClickGain * volumeScale
      : (surface === 'carpet' ? 0.14 : 0.22) * volumeScale;
  texGain.gain.setValueAtTime(Math.max(0.001, texAmp), startTime);
  texGain.gain.exponentialRampToValueAtTime(0.001, startTime + texDur);

  texSrc.connect(filter);
  filter.connect(texGain);
  texGain.connect(destination);
  texSrc.start(startTime);
}

export function playOlgaSetGaitStep(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  gaitOrMode: OlgaSetGaitId | string,
  surface: OlgaSurfaceKind = 'hard',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  hasReverb: boolean = false,
  reverbDelay?: AudioNode | null
): void {
  if (!ctx || !sfxGain) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const profile =
    gaitOrMode in OLGA_SET_GAIT_PROFILES
      ? OLGA_SET_GAIT_PROFILES[gaitOrMode as OlgaSetGaitId]
      : resolveOlgaSetGait(gaitOrMode);

  const now = ctx.currentTime;
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0.85, now);

  const panner = createPanner(x, y, z);
  bus.connect(panner);
  panner.connect(sfxGain);

  if (hasReverb && reverbDelay) {
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.1, now);
    bus.connect(wet);
    wet.connect(reverbDelay);
  }

  profile.pawTapOffsetsSec.forEach((offset, idx) => {
    const tapScale = idx === 0 ? profile.volumeScale : profile.volumeScale * 0.82;
    playSingleRealWorldPawStep(
      ctx,
      bus,
      now + offset,
      surface,
      tapScale,
      profile.clawClickGain
    );
  });
}

export function playOlgaOrdinaryScoot(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  surface: OlgaSurfaceKind = 'hard',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  hasReverb: boolean = false,
  reverbDelay?: AudioNode | null
): void {
  playOlgaSetGaitStep(
    ctx,
    sfxGain,
    createPanner,
    'Ordinary_Stroll',
    surface,
    x,
    y,
    z,
    hasReverb,
    reverbDelay
  );
}
