/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Building_Blocks/Obstacles/index.tsx
 *
 * Canonical Building Blocks Obstacles SFX router (Wall Hits, Collisions, Bushes).
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';
import { ReverbProfileAI } from '@/src/System/AI/In-Game/Category/Sound';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';

export async function playCollisionSound(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  hasReverb?: boolean
) {
  const { ctx, sfxGain, createPanner, connectSFX, currentReverbProfile } = context;
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(100, now);
  osc.frequency.linearRampToValueAtTime(40, now + 0.3);
  gain.gain.setValueAtTime(0.5, now);
  gain.gain.linearRampToValueAtTime(0.01, now + 0.3);

  osc.connect(gain);
  gain.connect(panner);
  const useReverb =
    hasReverb !== undefined
      ? hasReverb
      : Boolean(currentReverbProfile && currentReverbProfile.gain > 0);
  if (typeof connectSFX === 'function') {
    connectSFX(panner, useReverb);
  } else {
    panner.connect(sfxGain);
  }
  osc.onended = () => {
    try { osc.disconnect(); gain.disconnect(); panner.disconnect(); } catch {}
  };

  osc.start(now);
  osc.stop(now + 0.3);
}

export async function playWallHit(
  contextState: any,
  area: string = contextState?.currentArea || '',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  panX?: number,
  panY?: number,
  panZ?: number
) {
  const spec = ReverbProfileAI.resolveAreaSpec(area, x, y);
  const hasReverb = Boolean(spec.reverbProfile && spec.reverbProfile.gain > 0);
  if (hasReverb && typeof contextState.setReverbProfile === 'function') {
    contextState.setReverbProfile(spec.reverbProfile);
  }
  const resolvedPanX = panX !== undefined ? panX : 0;
  const resolvedPanY = panY !== undefined ? panY : 0;
  const resolvedPanZ = panZ !== undefined ? panZ : -1;
  await playCollisionSound(contextState, resolvedPanX, resolvedPanY, resolvedPanZ, hasReverb);
}

export async function playBushHit(
  context: SoundContext,
  _x: number = 0,
  _y: number = 0,
  _z: number = 0
) {
  const { ctx, sfxGain } = context;
  const now = ctx.currentTime;
  const slice = getPooledNoiseSlice(ctx, 0.2);
  const noise = ctx.createBufferSource();
  noise.buffer = slice.buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1000, now);
  filter.frequency.exponentialRampToValueAtTime(100, now + 0.2);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(sfxGain);
  noise.onended = () => {
    try { noise.disconnect(); filter.disconnect(); gain.disconnect(); } catch {}
  };

  noise.start(now, slice.offset, slice.duration);
}
