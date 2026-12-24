/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Animal/Dog/Poodle/Interactions/index.tsx
 *
 * Categorized Poodle Interaction SFX: Petting, Collar Grasp, Default Grasp,
 * Leaning Forward, and Returning Upright.
 * Enforces explicit Zero-Fallback character branching.
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';
import { SPATIAL_LISTENER_CENTER } from '@/src/System/Sound/Panner/General';
import { getPooledNoiseSlice } from '@/src/System/Sound/Synths/NoiseBufferPool';
import * as AbigaySynth from '@/src/Characters/Poodles/Abigay_Rose_Kone/Sounds/Synthesizer';
import * as AnninneAmeliaSynth from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/Sounds/Synthesizer';
import * as DymondSynth from '@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds/Sounds/Synthesizer';
import * as AbigailSynth from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Sounds/Synthesizer';
import * as ChloeSynth from '@/src/Characters/Poodles/Chloe_Joseph_Gray-Michaels/Sounds/Synthesizer';
import * as OlgaSynth from '@/src/Characters/Poodles/Olga-Olivia_Jospehs/Sounds/Synthesizer';

const POODLE_INTERACTION_SYNTH_MAP: Record<string, any> = {
  'Abigay Rose Kone': AbigaySynth,
  'Anninne-Amelia Rose Julisus': AnninneAmeliaSynth,
  'Dymond Daisy Qin-Reynolds': DymondSynth,
  'Abigail Marigold Kenyatta': AbigailSynth,
  // Classic White Poodle retains her canonical interaction synthesis verbatim (never diluted or defaulted).
  'Classic White Poodle': AbigaySynth,
  'White Poodle': AbigaySynth,
  'Chloe Joseph Gray-Michaels': ChloeSynth,
  'Olga-Olivia': OlgaSynth,
};

function makeCenteredPannerFactory(
  createPanner: (x: number, y: number, z: number) => PannerNode
): () => PannerNode {
  const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
  return () => createPanner(centerX, centerY, centerZ);
}

export async function playPetSound(
  context: SoundContext,
  _x: number = 0,
  _y: number = 0,
  _z: number = 0,
  volumeMultiplier: number = 1.0,
  animal: string = ''
) {
  if (!animal) {
    console.warn('[Zero-Fallback Alert] playPetSound invoked without explicit animal identifier.');
    return;
  }
  const { ctx, sfxGain, createPanner } = context;
  const synth = POODLE_INTERACTION_SYNTH_MAP[animal];
  if (synth) {
    const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
    synth.playPetSound(ctx, sfxGain, makeCenteredPannerFactory(createPanner), centerX, centerY, centerZ, volumeMultiplier);
  } else {
    console.warn(`[Zero-Fallback Alert] No pet sound synthesis found for animal: ${animal}`);
  }
}

export async function playCollarGraspSound(
  context: SoundContext,
  _x: number = 0,
  _y: number = 0,
  _z: number = 0,
  volumeMultiplier: number = 1.0,
  animal: string = ''
) {
  if (!animal) {
    console.warn('[Zero-Fallback Alert] playCollarGraspSound invoked without explicit animal identifier.');
    return;
  }
  const { ctx, sfxGain, createPanner } = context;
  const synth = POODLE_INTERACTION_SYNTH_MAP[animal];
  if (synth) {
    const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
    synth.playCollarGraspSound(ctx, sfxGain, makeCenteredPannerFactory(createPanner), centerX, centerY, centerZ, volumeMultiplier);
  } else {
    console.warn(`[Zero-Fallback Alert] No collar grasp synthesis found for animal: ${animal}`);
  }
}

export async function playDefaultGraspSound(
  context: SoundContext,
  _x: number = 0,
  _y: number = 0,
  _z: number = 0,
  volumeMultiplier: number = 1.0
) {
  const { ctx, sfxGain, createPanner } = context;
  const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
  const now = ctx.currentTime;
  const slice = getPooledNoiseSlice(ctx, 0.1);
  const noise = ctx.createBufferSource();
  noise.buffer = slice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(500, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.03 * volumeMultiplier, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  const panner = createPanner(centerX, centerY, centerZ);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  noise.onended = () => {
    try {
      noise.disconnect();
      filter.disconnect();
      gain.disconnect();
      panner.disconnect();
    } catch {}
  };
  noise.start(now, slice.offset, slice.duration);
}

export async function playLeanForwardSound(
  context: SoundContext,
  _x: number = 0,
  _y: number = 0,
  _z: number = 0,
  volumeMultiplier: number = 1.0,
  animal: string = ''
) {
  if (!animal) {
    console.warn('[Zero-Fallback Alert] playLeanForwardSound invoked without explicit animal identifier.');
    return;
  }
  const { ctx, sfxGain, createPanner } = context;
  const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
  const centeredPanner = makeCenteredPannerFactory(createPanner);
  if (animal === 'Olga-Olivia') {
    OlgaSynth.playOrdinaryLeanSound(ctx, sfxGain, centeredPanner, centerX, centerY, centerZ, volumeMultiplier);
    return;
  }
  if (animal === 'Chloe Joseph Gray-Michaels') {
    console.warn(`[Zero-Fallback Alert] No lean-forward synthesis assigned for Babylonian animal: ${animal}`);
    return;
  }
  const synth = POODLE_INTERACTION_SYNTH_MAP[animal];
  if (synth) {
    synth.playLeanForwardSound(ctx, sfxGain, centeredPanner, centerX, centerY, centerZ, volumeMultiplier);
  } else {
    console.warn(`[Zero-Fallback Alert] No lean-forward synthesis found for animal: ${animal}`);
  }
}

export async function playReturnUprightSound(
  context: SoundContext,
  _x: number = 0,
  _y: number = 0,
  _z: number = 0,
  volumeMultiplier: number = 1.0,
  animal: string = ''
) {
  if (!animal) {
    console.warn('[Zero-Fallback Alert] playReturnUprightSound invoked without explicit animal identifier.');
    return;
  }
  const { ctx, sfxGain, createPanner } = context;
  const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
  const centeredPanner = makeCenteredPannerFactory(createPanner);
  if (animal === 'Olga-Olivia') {
    OlgaSynth.playOrdinaryReturnUprightSound(ctx, sfxGain, centeredPanner, centerX, centerY, centerZ, volumeMultiplier);
    return;
  }
  if (animal === 'Chloe Joseph Gray-Michaels') {
    console.warn(`[Zero-Fallback Alert] No return-upright synthesis assigned for Babylonian animal: ${animal}`);
    return;
  }
  const synth = POODLE_INTERACTION_SYNTH_MAP[animal];
  if (synth) {
    synth.playReturnUprightSound(ctx, sfxGain, centeredPanner, centerX, centerY, centerZ, volumeMultiplier);
  } else {
    console.warn(`[Zero-Fallback Alert] No return-upright synthesis found for animal: ${animal}`);
  }
}
