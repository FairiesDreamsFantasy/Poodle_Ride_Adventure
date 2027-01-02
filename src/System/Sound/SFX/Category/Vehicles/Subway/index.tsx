/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Vehicles/Subway/index.tsx
 *
 * Canonical Subterranean Subway Vehicle SFX for Rasta-Manor's Garden South Barrier:
 * Multi-layered procedural subway pass below grade (Doppler tunnel airflow, dual-frequency
 * concrete-tunnel sub-bass rumble, bogie rail-joint clack cadence, and soft steel
 * wheel-flange resonance), plus Subway Gate Pass chime.
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

let lastSubwayPassStartedAt = 0;

export async function playSubwayPass(
  context: SoundContext,
  x: number = 0,
  y: number = -0.5,
  z: number = 0,
  intensity: number = 1.0,
  filterFreq: number = 280
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;

  // Prevent overlapping chaotic train passes inside the same 7.5s window
  if (now - lastSubwayPassStartedAt < 7.5) {
    return;
  }
  lastSubwayPassStartedAt = now;

  const clampedIntensity = Math.max(0.08, Math.min(1.35, Number.isFinite(intensity) ? intensity : 1.0));
  const safeCutoff = Math.max(90, Math.min(900, Number.isFinite(filterFreq) ? filterFreq : 280));
  const duration = 6.8;

  // Travel slightly below the listener along the South trench (left-to-right or right-to-left)
  const travelDir = Math.random() < 0.5 ? 1 : -1;
  const startX = Math.max(-1, Math.min(1, x - travelDir * 0.65));
  const endX = Math.max(-1, Math.min(1, x + travelDir * 0.65));
  const panner = createPanner(startX, y, z);
  panner.connect(sfxGain);

  if (panner.positionX && typeof panner.positionX.linearRampToValueAtTime === 'function') {
    panner.positionX.setValueAtTime(startX, now);
    panner.positionX.linearRampToValueAtTime(endX, now + duration);
  }

  // Layer 1: Concrete-tunnel air displacement & Doppler low-pass roar
  const slice = getPooledNoiseSlice(ctx, duration);
  const noise = ctx.createBufferSource();
  noise.buffer = slice.buffer;

  const tunnelFilter = ctx.createBiquadFilter();
  tunnelFilter.type = 'lowpass';
  tunnelFilter.Q.setValueAtTime(1.1, now);
  tunnelFilter.frequency.setValueAtTime(Math.max(85, safeCutoff * 0.65), now);
  tunnelFilter.frequency.exponentialRampToValueAtTime(safeCutoff * 1.18, now + duration * 0.42);
  tunnelFilter.frequency.exponentialRampToValueAtTime(Math.max(75, safeCutoff * 0.52), now + duration);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.linearRampToValueAtTime(0.32 * clampedIntensity, now + duration * 0.36);
  noiseGain.gain.linearRampToValueAtTime(0.34 * clampedIntensity, now + duration * 0.58);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  noise.connect(tunnelFilter);
  tunnelFilter.connect(noiseGain);
  noiseGain.connect(panner);
  noise.onended = () => {
    try {
      noise.disconnect();
      tunnelFilter.disconnect();
      noiseGain.disconnect();
      panner.disconnect();
    } catch {}
  };
  noise.start(now, slice.offset, slice.duration);

  // Layer 2: Deep subterranean concrete-slab rumble (36 Hz + 54 Hz harmonic beat)
  const rumbleA = ctx.createOscillator();
  const rumbleB = ctx.createOscillator();
  const rumbleGain = ctx.createGain();
  rumbleA.type = 'sine';
  rumbleB.type = 'triangle';
  rumbleA.frequency.setValueAtTime(38, now);
  rumbleA.frequency.exponentialRampToValueAtTime(33, now + duration);
  rumbleB.frequency.setValueAtTime(56, now);
  rumbleB.frequency.exponentialRampToValueAtTime(49, now + duration);

  rumbleGain.gain.setValueAtTime(0.0001, now);
  rumbleGain.gain.linearRampToValueAtTime(0.18 * clampedIntensity, now + duration * 0.42);
  rumbleGain.gain.linearRampToValueAtTime(0.16 * clampedIntensity, now + duration * 0.62);
  rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  rumbleA.connect(rumbleGain);
  rumbleB.connect(rumbleGain);
  rumbleGain.connect(panner);
  rumbleA.onended = () => {
    try {
      rumbleA.disconnect();
      rumbleB.disconnect();
      rumbleGain.disconnect();
    } catch {}
  };
  rumbleA.start(now);
  rumbleB.start(now);
  rumbleA.stop(now + duration);
  rumbleB.stop(now + duration);

  // Layer 3: Steel wheel-flange Doppler resonance (muted by concrete tunnel depth)
  const flange = ctx.createOscillator();
  const flangeFilter = ctx.createBiquadFilter();
  const flangeGain = ctx.createGain();
  flange.type = 'sawtooth';
  flange.frequency.setValueAtTime(520, now);
  flange.frequency.exponentialRampToValueAtTime(440, now + duration);
  flangeFilter.type = 'bandpass';
  flangeFilter.frequency.setValueAtTime(Math.min(620, safeCutoff * 1.9), now);
  flangeFilter.Q.setValueAtTime(5.5, now);

  flangeGain.gain.setValueAtTime(0.0001, now);
  flangeGain.gain.linearRampToValueAtTime(0.032 * clampedIntensity, now + duration * 0.45);
  flangeGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.92);

  flange.connect(flangeFilter);
  flangeFilter.connect(flangeGain);
  flangeGain.connect(panner);
  flange.onended = () => {
    try {
      flange.disconnect();
      flangeFilter.disconnect();
      flangeGain.disconnect();
    } catch {}
  };
  flange.start(now);
  flange.stop(now + duration);

  // Layer 4: Bogie rail-joint "clack-clack" rhythmic cadence (4 passing cars)
  const clackFilter = ctx.createBiquadFilter();
  clackFilter.type = 'bandpass';
  clackFilter.frequency.setValueAtTime(Math.min(480, safeCutoff * 1.4), now);
  clackFilter.Q.setValueAtTime(2.2, now);
  clackFilter.connect(panner);

  const carOffsets = [1.1, 2.25, 3.4, 4.55];
  carOffsets.forEach((carTime, idx) => {
    const carPeak = (idx === 1 || idx === 2 ? 1.0 : 0.72) * clampedIntensity * 0.085;
    [0, 0.19].forEach((axleOffset) => {
      const hitAt = now + carTime + axleOffset;
      const clackOsc = ctx.createOscillator();
      const clackEnv = ctx.createGain();
      clackOsc.type = 'triangle';
      clackOsc.frequency.setValueAtTime(145, hitAt);
      clackOsc.frequency.exponentialRampToValueAtTime(62, hitAt + 0.075);

      clackEnv.gain.setValueAtTime(0.0001, hitAt);
      clackEnv.gain.linearRampToValueAtTime(carPeak, hitAt + 0.008);
      clackEnv.gain.exponentialRampToValueAtTime(0.0001, hitAt + 0.08);

      clackOsc.connect(clackEnv);
      clackEnv.connect(clackFilter);
      clackOsc.onended = () => {
        try {
          clackOsc.disconnect();
          clackEnv.disconnect();
        } catch {}
      };
      clackOsc.start(hitAt);
      clackOsc.stop(hitAt + 0.085);
    });
  });

  // Clean up shared clackFilter after final bogie passes
  setTimeout(() => {
    try {
      clackFilter.disconnect();
    } catch {}
  }, Math.ceil((duration + 0.3) * 1000));
}

export async function playPassSound(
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
  osc.frequency.setValueAtTime(880, now);
  osc.frequency.exponentialRampToValueAtTime(1320, now + 0.1);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  osc.onended = () => {
    try { osc.disconnect(); gain.disconnect(); panner.disconnect(); } catch {}
  };
  osc.start(now);
  osc.stop(now + 0.1);
}
