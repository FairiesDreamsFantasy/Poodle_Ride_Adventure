/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Building_Blocks/Doors/index.tsx
 *
 * Canonical Building Blocks Doors SFX router (Sliding Doors, Material Profiles,
 * Crafted Doors, Lock & Shut effects).
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';
import { slidingDoorSynth, DoorSoundOptions } from './Sliding_Door';

export * from './Sliding_Door';

export const playDoorShut = async (
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) => {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);

  osc.type = 'square';
  osc.frequency.setValueAtTime(100, now);
  osc.frequency.exponentialRampToValueAtTime(40, now + 0.2);
  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  osc.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);

  osc.start();
  osc.stop(now + 0.2);
};

export function playDoorLockSound(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.15);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.15);
  } catch {
    // Ignore audio errors
  }
}

export function playSlidingDoor(options?: DoorSoundOptions): void {
  slidingDoorSynth.playSlidingDoorSound(options);
}
