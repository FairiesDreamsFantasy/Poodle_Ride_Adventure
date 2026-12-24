/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from './Gallop';
export * from './Canter';
export * from './Trot';
export * from './Walk';
export * from './Jump';

import { SoundContext } from '@/src/System/Sound/SoundContext';

export async function playPoodleScoot(
  context: SoundContext,
  area: string = 'Foyer',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  animal: string = 'Abigay Rose Kone'
) {
  await context.playWithSynth('playPoodleScoot', area, x, y, z, animal);
}

export async function playPoodleThump(
  context: SoundContext,
  area: string = 'Foyer',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  animal: string = 'Abigay Rose Kone',
  landingKinematics?: import('@/src/System/AI/In-Game/Category/Sound/Landing').LandingKinematicsMetadata
) {
  await context.playWithSynth('playPoodleThump', area, x, y, z, animal, landingKinematics);
}

export async function playForwardSound(
  context: SoundContext,
  area: string = 'Foyer',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  animal: string = 'Abigay Rose Kone'
) {
  const mode = context.currentSynthMode || 'Classic';
  if (
    mode === 'Advanced' ||
    mode === 'Advanced Yamaha' ||
    mode === 'ADVANCED' ||
    mode === 'Mix'
  ) {
    await context.playWithSynth('playPoodleWalk', area, x, y, z, animal);
    return;
  }

  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(200, now);
  osc.frequency.linearRampToValueAtTime(250, now + 0.1);
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.linearRampToValueAtTime(0.01, now + 0.1);

  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);

  osc.onended = () => {
    try {
      osc.disconnect();
      gain.disconnect();
      panner.disconnect();
    } catch {}
  };

  osc.start(now);
  osc.stop(now + 0.1);
}
