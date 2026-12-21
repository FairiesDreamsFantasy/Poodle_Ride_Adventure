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
import * as AbigaySynth from '@/src/Characters/Poodles/Abigay_Rose_Kone/Sounds/Synthesizer';
import * as AnninneAmeliaSynth from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/Sounds/Synthesizer';
import * as DymondSynth from '@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds/Sounds/Synthesizer';
import * as AbigailSynth from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Sounds/Synthesizer';
import * as ChloeSynth from '@/src/Characters/Poodles/Chloe_Joseph_Gray-Michaels/Sounds/Synthesizer';
import * as OlgaSynth from '@/src/Characters/Poodles/Olga-Olivia_Jospehs/Sounds/Synthesizer';

export async function playPetSound(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  volumeMultiplier: number = 1.0,
  animal: string = 'Abigay Rose Kone'
) {
  const { ctx, sfxGain, createPanner } = context;

  const synthMap: Record<string, any> = {
    'Abigay Rose Kone': AbigaySynth,
    'Anninne-Amelia Rose Julisus': AnninneAmeliaSynth,
    'Dymond Daisy Qin-Reynolds': DymondSynth,
    'Abigail Marigold Kenyatta': AbigailSynth,
    'Chloe Joseph Gray-Michaels': ChloeSynth,
    'Olga-Olivia': OlgaSynth,
  };

  const synth = synthMap[animal];
  if (synth) {
    synth.playPetSound(ctx, sfxGain, createPanner, x, y, z, volumeMultiplier);
  } else {
    console.warn(`[Zero-Fallback Alert] No pet sound synthesis found for animal: ${animal}`);
  }
}

export async function playCollarGraspSound(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  volumeMultiplier: number = 1.0,
  animal: string = 'Abigay Rose Kone'
) {
  const { ctx, sfxGain, createPanner } = context;

  const synthMap: Record<string, any> = {
    'Abigay Rose Kone': AbigaySynth,
    'Anninne-Amelia Rose Julisus': AnninneAmeliaSynth,
    'Dymond Daisy Qin-Reynolds': DymondSynth,
    'Abigail Marigold Kenyatta': AbigailSynth,
    'Chloe Joseph Gray-Michaels': ChloeSynth,
    'Olga-Olivia': OlgaSynth,
  };

  const synth = synthMap[animal];
  if (synth) {
    synth.playCollarGraspSound(ctx, sfxGain, createPanner, x, y, z, volumeMultiplier);
  } else {
    console.warn(`[Zero-Fallback Alert] No collar grasp synthesis found for animal: ${animal}`);
  }
}

export async function playDefaultGraspSound(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  volumeMultiplier: number = 1.0
) {
  const { ctx, sfxGain, createPanner } = context;
  const now = ctx.currentTime;
  const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseBuffer.length; i++) output[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(500, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.03 * volumeMultiplier, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(createPanner(x, y, z)).connect(sfxGain);
  noise.start();
}

export async function playLeanForwardSound(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  volumeMultiplier: number = 1.0,
  animal: string = 'Abigay Rose Kone'
) {
  const { ctx, sfxGain, createPanner } = context;
  if (animal === 'Olga-Olivia') {
    OlgaSynth.playOrdinaryLeanSound(ctx, sfxGain, createPanner, x, y, z, volumeMultiplier);
    return;
  }
  const synthMap: Record<string, any> = {
    'Abigay Rose Kone': AbigaySynth,
    'Anninne-Amelia Rose Julisus': AnninneAmeliaSynth,
    'Dymond Daisy Qin-Reynolds': DymondSynth,
    'Abigail Marigold Kenyatta': AbigailSynth,
  };

  const synth = synthMap[animal];
  if (synth) {
    synth.playLeanForwardSound(ctx, sfxGain, createPanner, x, y, z, volumeMultiplier);
  }
}

export async function playReturnUprightSound(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  volumeMultiplier: number = 1.0,
  animal: string = 'Abigay Rose Kone'
) {
  const { ctx, sfxGain, createPanner } = context;
  if (animal === 'Olga-Olivia') {
    OlgaSynth.playOrdinaryReturnUprightSound(ctx, sfxGain, createPanner, x, y, z, volumeMultiplier);
    return;
  }
  const synthMap: Record<string, any> = {
    'Abigay Rose Kone': AbigaySynth,
    'Anninne-Amelia Rose Julisus': AnninneAmeliaSynth,
    'Dymond Daisy Qin-Reynolds': DymondSynth,
    'Abigail Marigold Kenyatta': AbigailSynth,
  };

  const synth = synthMap[animal];
  if (synth) {
    synth.playReturnUprightSound(ctx, sfxGain, createPanner, x, y, z, volumeMultiplier);
  }
}
