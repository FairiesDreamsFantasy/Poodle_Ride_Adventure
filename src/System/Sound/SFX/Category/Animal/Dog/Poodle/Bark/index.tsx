/**
 * src/System/Sound/SFX/Category/Animal/Dog/Poodle/Bark/index.tsx
 *
 * Canonical categorized Poodle Bark synthesizer router.
 * Preserves 64-bit precision synthesis, Zero-Fallback Policy (excluding Babylonian characters),
 * and Classic White Poodle 'Classic_A'/'Classic_AA' routing.
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';
import { NO_REVERB } from '@/src/System/Sound/Reverberation_Effects_List';
import {
  getReverbProfileForArea,
  shouldResetReverbForArea,
  getEffectiveEchoState,
  isMeditationArea,
  isInternalReverbEnabled,
} from '@/src/System/Sound/Reverberation_Effects_List/Algorithms';
import { playModularElegantEcho } from '@/src/System/Engine/Audio/General';
import * as AbigaySynth from '@/src/Characters/Poodles/Abigay_Rose_Kone/Sounds/Synthesizer';
import * as AnninneAmeliaSynth from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/Sounds/Synthesizer';
import * as AbigailSynth from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Sounds/Synthesizer';
import * as DymondSynth from '@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds/Sounds/Synthesizer';
import * as ClassicWhitePoodleSynth from '@/src/Characters/Poodles/Classic/White_Poodle/Sounds/Synthesizer';
import { disambiguatePoodle } from '@/src/System/Registry/Characters/Poodles/Disambiguation';
import { createUnified64BitBarkBuffer } from './Synthesis64Bit';

export { createUnified64BitBarkBuffer } from './Synthesis64Bit';
export * from './Synthesis64Bit';

export function play64BitElegantBark(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  animal: string = 'Abigay Rose Kone',
  disableInternalEcho: boolean = false,
  isInternalReverbEnabled: boolean = false,
  type: 'Generic' | 'BOW' | 'Classic_A' | 'Classic_AA' = 'Generic',
  disableDescendingPitch: boolean = false
) {
  const sampleRate = ctx.sampleRate;
  const data64 = createUnified64BitBarkBuffer(
    sampleRate,
    animal,
    type,
    disableInternalEcho,
    isInternalReverbEnabled,
    disableDescendingPitch
  );

  const buffer = ctx.createBuffer(1, data64.length, sampleRate);
  const data32 = buffer.getChannelData(0);
  for (let i = 0; i < data64.length; i++) {
    data32[i] = data64[i];
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const panner = createPanner(x, y, z);

  source.connect(panner);
  panner.connect(sfxGain);

  source.start();
  return source;
}

export async function playPoodleBark(
  contextState: any,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  area: string = 'Foyer',
  animal: string = 'Abigay Rose Kone',
  barkType: string = 'Generic'
) {
  try {
    contextState.init();
    const { ctx, sfxGain, reverbDelay } = contextState;

    const profile = getReverbProfileForArea(area);
    const hasReverb = profile && profile !== NO_REVERB;
    const disableInternalEcho = profile.disableInternalEcho || false;

    if (hasReverb) {
      contextState.setReverbProfile(profile);
    } else if (shouldResetReverbForArea(area)) {
      contextState.setReverbProfile(null);
    }

    const isSpecificMeditationArea = isMeditationArea(area);
    const effectiveDisableInternalEcho = getEffectiveEchoState(area, disableInternalEcho);

    const barkGain = ctx.createGain();
    barkGain.connect(sfxGain);
    if (hasReverb) {
      barkGain.connect(reverbDelay);
    }

    const internalReverbEnabled = isInternalReverbEnabled(area, isSpecificMeditationArea);
    const disableDescendingPitch = false;

    const normalizedAnimal = animal === 'White Poodle' ? 'Classic White Poodle' : animal;
    const isClassic = normalizedAnimal === 'Classic White Poodle' || animal.includes('Classic');
    const isAllowedElegantAnimal =
      normalizedAnimal === 'Abigay Rose Kone' ||
      normalizedAnimal === 'Anninne-Amelia Rose Julisus' ||
      normalizedAnimal === 'Dymond Daisy Qin-Reynolds' ||
      normalizedAnimal === 'Abigail Marigold Kenyatta' ||
      normalizedAnimal === 'Classic White Poodle';

    // SCIENTIFIC MANDATE: ZERO-FALLBACK Policy
    // Prevents Babylonian characters (e.g., Olga-Olivia, Priscilla) from using elegant synthesis.
    if (!isAllowedElegantAnimal) {
      return;
    }

    // Classic white poodle resolves to authentic classic elegant bark ('Classic_A' / 'Classic_AA'), never modern 'BOW'.
    const effectiveBarkType = isClassic && (barkType === 'Generic' || barkType === 'BOW') ? 'Classic_A' : barkType;

    if (contextState.currentBitMode === '64-bit' || contextState.currentBitMode === '64BIT') {
      play64BitElegantBark(
        ctx,
        barkGain,
        (pX, pY, pZ) => contextState.createPanner(pX, pY, pZ),
        x, y, z,
        normalizedAnimal,
        true,
        internalReverbEnabled,
        effectiveBarkType as any,
        disableDescendingPitch
      );
    } else {
      const synthMap: Record<string, any> = {
        'Anninne-Amelia Rose Julisus': AnninneAmeliaSynth,
        'Abigail Marigold Kenyatta': AbigailSynth,
        'Dymond Daisy Qin-Reynolds': DymondSynth,
        'Classic White Poodle': ClassicWhitePoodleSynth,
        'White Poodle': ClassicWhitePoodleSynth,
        'Abigay Rose Kone': AbigaySynth,
      };

      const synthModule = synthMap[normalizedAnimal];
      if (!synthModule) {
        return;
      }

      const synthFn = synthModule.playElegantBark;
      synthFn(
        ctx,
        barkGain,
        (pX: number, pY: number, pZ: number) => contextState.createPanner(pX, pY, pZ),
        x, y, z,
        true,
        internalReverbEnabled,
        effectiveBarkType as any,
        disableDescendingPitch
      );
    }

    if (!effectiveDisableInternalEcho) {
      playModularElegantEcho(() => {}, internalReverbEnabled);
    }
  } catch (e) {
    console.error('playPoodleBark failed:', e);
  }
}

export async function playStandardizedElegantBark(
  contextState: any,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  area: string = 'Foyer',
  animal: string = 'Abigay Rose Kone',
  barkType: string = 'Generic'
) {
  const pData = disambiguatePoodle(animal);
  if (!pData || !pData.isElegant) {
    return;
  }
  return playPoodleBark(contextState, x, y, z, area, animal, barkType);
}

export async function playMultipleBarks(
  contextState: any,
  count: number,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  area: string = 'Foyer',
  animal: string = 'Abigay Rose Kone',
  barkType: string = 'Generic'
) {
  for (let i = 0; i < count; i++) {
    const delay = i * 0.4;
    setTimeout(() => {
      contextState.playPoodleBark(x, y, z, area, animal, barkType);
    }, delay * 1000);
  }
}

export async function playDymondElegantBark(context: any) {
  const { playElegantBark } = await import('@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds');
  const { ctx, connectSFX } = context;
  playElegantBark(ctx, connectSFX);
}

export async function playYellowPoodleBark(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, createPanner, connectSFX } = context;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(400, now);
  osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.3, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

  const panner = createPanner(x, y, z);
  connectSFX(panner, true);
  osc.connect(gain);
  gain.connect(panner);

  osc.start(now);
  osc.stop(now + 0.15);
}

export * from './BOW';
export * from './Classic';
