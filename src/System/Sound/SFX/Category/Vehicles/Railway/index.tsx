/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Vehicles/Railway/index.tsx
 *
 * Canonical Subterranean Subway Tunnel & Distant Railway Rumble SFX.
 * Positioned below grade near Rasta-Manor's Garden South barrier.
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export async function playRailwayRumble(
  context: SoundContext,
  x: number = 0,
  y: number = -0.5,
  z: number = 0,
  volume: number = 0.045,
  filterFreq: number = 190
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const duration = 3.4;
  const safeVol = Math.max(0.008, Math.min(0.22, Number.isFinite(volume) ? volume : 0.045));
  const safeCutoff = Math.max(80, Math.min(480, Number.isFinite(filterFreq) ? filterFreq : 190));

  const panner = createPanner(x, y, z);
  panner.connect(sfxGain);

  // Sub-bass tunnel resonance (38 Hz fundamental + 76 Hz harmonic)
  const oscLow = ctx.createOscillator();
  const oscHarm = ctx.createOscillator();
  const oscGain = ctx.createGain();
  oscLow.type = 'sine';
  oscHarm.type = 'triangle';
  oscLow.frequency.setValueAtTime(39, now);
  oscLow.frequency.exponentialRampToValueAtTime(35, now + duration);
  oscHarm.frequency.setValueAtTime(78, now);
  oscHarm.frequency.exponentialRampToValueAtTime(70, now + duration);

  oscGain.gain.setValueAtTime(0.0001, now);
  oscGain.gain.linearRampToValueAtTime(safeVol * 0.72, now + duration * 0.45);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscLow.connect(oscGain);
  oscHarm.connect(oscGain);
  oscGain.connect(panner);

  // Filtered subterranean ventilation & distant rail rumble bed
  const slice = getPooledNoiseSlice(ctx, duration);
  const noise = ctx.createBufferSource();
  noise.buffer = slice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(safeCutoff, now);
  filter.Q.setValueAtTime(0.9, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.linearRampToValueAtTime(safeVol * 0.55, now + duration * 0.45);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(panner);

  oscLow.onended = () => {
    try {
      oscLow.disconnect();
      oscHarm.disconnect();
      oscGain.disconnect();
      noise.disconnect();
      filter.disconnect();
      noiseGain.disconnect();
      panner.disconnect();
    } catch {}
  };

  oscLow.start(now);
  oscHarm.start(now);
  oscLow.stop(now + duration);
  oscHarm.stop(now + duration);
  noise.start(now, slice.offset, slice.duration);
}
