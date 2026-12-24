/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Animal/Dog/Poodle/Movement/Jump/index.tsx
 *
 * Categorized Poodle Jump, Running Jump, and Hop synthesis router.
 * Enforces Zero-Fallback Policy & strictly isolates Olga-Olivia / Babylonian poodles
 * from the crafted/standardized jump and running-jump architecture.
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';
import * as AbigaySynth from '@/src/Characters/Poodles/Abigay_Rose_Kone/Sounds/Synthesizer';
import * as AnninneAmeliaSynth from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/Sounds/Synthesizer';
import * as DymondSynth from '@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds/Sounds/Synthesizer';
import * as AbigailSynth from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Sounds/Synthesizer';
import {
  playJumpSound as playJump,
  playRunningJumpSound as playRunningJump,
} from '@/src/System/Registry/Sound/SFX/Poodle/Movement';
import {
  disambiguatePoodle,
  PoodleClass,
} from '@/src/System/Registry/Characters/Poodles/Disambiguation';
import { ReverbProfileAI } from '@/src/System/AI/In-Game/Category/Sound';

export async function playJumpSound(
  context: SoundContext,
  area: string = 'Foyer',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  animal: string = 'Abigay Rose Kone'
) {
  const { ctx, connectSFX, currentSynthMode } = context;
  const reverbSpec = ReverbProfileAI.resolveAreaSpec(area, x, y);
  const hasReverb = Boolean(reverbSpec.reverbProfile && reverbSpec.reverbProfile.gain > 0);
  context.setReverbProfile?.(hasReverb ? reverbSpec.reverbProfile : null);
  const normalizedAnimal =
    animal === 'Abigail Marigold_Kenyatta' ? 'Abigail Marigold Kenyatta' : animal;

  const pData = disambiguatePoodle(normalizedAnimal);
  if (!pData || pData.className === PoodleClass.BABYLONIAN) return;

  const mode = currentSynthMode || 'Classic';
  const isAdvanced =
    mode === 'Advanced' || mode === 'Advanced Yamaha' || mode === 'ADVANCED';
  const isMix = mode === 'Mix';

  if (pData.className === PoodleClass.CLASSIC) {
    if (isAdvanced) {
      await context.playWithSynth('playJumpSound', area, x, y, z, normalizedAnimal);
      return;
    }
    playJump(ctx, connectSFX, hasReverb);
    if (isMix) {
      await context.playWithSynth('playJumpSound', area, x, y, z, normalizedAnimal);
    }
    return;
  }

  if (isAdvanced || isMix) {
    await context.playWithSynth('playJumpSound', area, x, y, z, normalizedAnimal);
    return;
  }

  if (normalizedAnimal === 'Abigay Rose Kone') {
    AbigaySynth.playJumpSound(ctx, connectSFX, hasReverb);
  } else if (normalizedAnimal === 'Anninne-Amelia Rose Julisus') {
    AnninneAmeliaSynth.playJumpSound(ctx, connectSFX, hasReverb);
  } else if (normalizedAnimal === 'Dymond Daisy Qin-Reynolds') {
    DymondSynth.playJumpSound(ctx, connectSFX, hasReverb);
  } else if (normalizedAnimal === 'Abigail Marigold Kenyatta') {
    AbigailSynth.playJumpSound(ctx, connectSFX, hasReverb);
  }
}

export async function playRunningJumpSound(
  context: SoundContext,
  area: string = 'Foyer',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  animal: string = 'Abigay Rose Kone'
) {
  const { ctx, connectSFX, currentSynthMode } = context;
  const reverbSpec = ReverbProfileAI.resolveAreaSpec(area, x, y);
  const hasReverb = Boolean(reverbSpec.reverbProfile && reverbSpec.reverbProfile.gain > 0);
  context.setReverbProfile?.(hasReverb ? reverbSpec.reverbProfile : null);
  const normalizedAnimal =
    animal === 'Abigail Marigold_Kenyatta' ? 'Abigail Marigold Kenyatta' : animal;

  const pData = disambiguatePoodle(normalizedAnimal);
  if (!pData || pData.className === PoodleClass.BABYLONIAN) return;

  const mode = currentSynthMode || 'Classic';
  const isAdvanced =
    mode === 'Advanced' || mode === 'Advanced Yamaha' || mode === 'ADVANCED';
  const isMix = mode === 'Mix';

  if (pData.className === PoodleClass.CLASSIC) {
    if (isAdvanced) {
      await context.playWithSynth('playRunningJumpSound', area, x, y, z, normalizedAnimal);
      return;
    }
    playRunningJump(ctx, connectSFX, hasReverb);
    if (isMix) {
      await context.playWithSynth('playRunningJumpSound', area, x, y, z, normalizedAnimal);
    }
    return;
  }

  if (isAdvanced || isMix) {
    await context.playWithSynth('playRunningJumpSound', area, x, y, z, normalizedAnimal);
    return;
  }

  if (normalizedAnimal === 'Abigay Rose Kone') {
    AbigaySynth.playRunningJumpSound(ctx, connectSFX, hasReverb);
  } else if (normalizedAnimal === 'Anninne-Amelia Rose Julisus') {
    AnninneAmeliaSynth.playRunningJumpSound(ctx, connectSFX, hasReverb);
  } else if (normalizedAnimal === 'Dymond Daisy Qin-Reynolds') {
    DymondSynth.playRunningJumpSound(ctx, connectSFX, hasReverb);
  } else if (normalizedAnimal === 'Abigail Marigold Kenyatta') {
    AbigailSynth.playRunningJumpSound(ctx, connectSFX, hasReverb);
  }
}

export async function playHopSound(
  context: SoundContext,
  area: string = 'Foyer',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  animal: string = 'Abigay Rose Kone'
) {
  const { ctx, connectSFX, currentSynthMode } = context;
  const reverbSpec = ReverbProfileAI.resolveAreaSpec(area, x, y);
  const hasReverb = Boolean(reverbSpec.reverbProfile && reverbSpec.reverbProfile.gain > 0);
  context.setReverbProfile?.(hasReverb ? reverbSpec.reverbProfile : null);
  const normalizedAnimal =
    animal === 'Abigail Marigold_Kenyatta' ? 'Abigail Marigold Kenyatta' : animal;

  const pData = disambiguatePoodle(normalizedAnimal);
  if (!pData || pData.className === PoodleClass.BABYLONIAN) return;

  const mode = currentSynthMode || 'Classic';
  const isAdvanced =
    mode === 'Advanced' || mode === 'Advanced Yamaha' || mode === 'ADVANCED';
  const isMix = mode === 'Mix';

  if (isAdvanced || isMix) {
    await context.playWithSynth('playJumpSound', area, x, y, z, normalizedAnimal);
    return;
  }

  if (normalizedAnimal === 'Abigay Rose Kone') {
    AbigaySynth.playHopSound(ctx, connectSFX, hasReverb);
  } else if (normalizedAnimal === 'Anninne-Amelia Rose Julisus') {
    AnninneAmeliaSynth.playHopSound(ctx, connectSFX, hasReverb);
  } else if (normalizedAnimal === 'Dymond Daisy Qin-Reynolds') {
    DymondSynth.playHopSound(ctx, connectSFX, hasReverb);
  } else if (normalizedAnimal === 'Abigail Marigold Kenyatta') {
    AbigailSynth.playHopSound(ctx, connectSFX, hasReverb);
  } else if (pData.className === PoodleClass.CLASSIC) {
    playJump(ctx, connectSFX, hasReverb);
  }
}

export async function playStandardizedJump(
  contextState: any,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  area: string = 'Foyer',
  animal: string = 'Abigay Rose Kone',
  isRunning: boolean = false
) {
  try {
    contextState.init();
    const { ctx, sfxGain } = contextState;

    const pData = disambiguatePoodle(animal);
    if (!pData || !pData.isElegant) {
      return;
    }

    const sfxConnector = (node: AudioNode, hasReverb: boolean) => {
      const panner = contextState.createPanner(x, y, z);
      node.connect(panner);
      panner.connect(sfxGain);
      if (hasReverb && contextState.reverbDelay) {
        node.connect(contextState.reverbDelay);
      }
      setTimeout(() => {
        try {
          node.disconnect();
          panner.disconnect();
        } catch {}
      }, 1500);
    };

    const reverbSpec = ReverbProfileAI.resolveAreaSpec(area, x, y);
    const hasReverb = Boolean(reverbSpec.reverbProfile && reverbSpec.reverbProfile.gain > 0);
    contextState.setReverbProfile?.(hasReverb ? reverbSpec.reverbProfile : null);

    if (isRunning) {
      playRunningJump(ctx, sfxConnector, hasReverb);
    } else {
      playJump(ctx, sfxConnector, hasReverb);
    }
  } catch (e) {
    console.error('playStandardizedJump failed:', e);
  }
}
