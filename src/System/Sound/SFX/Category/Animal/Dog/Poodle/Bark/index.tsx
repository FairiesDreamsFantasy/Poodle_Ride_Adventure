/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/Animal/Dog/Poodle/Bark/index.tsx
 *
 * Canonical categorized Poodle Bark synthesizer router.
 * Preserves 64-bit precision synthesis, Zero-Fallback Policy (excluding Babylonian characters),
 * and Classic White Poodle 'Classic_A'/'Classic_AA' routing.
 */

import { SoundContext } from '@/src/System/Sound/SoundContext';
import { ReverbProfileAI } from '@/src/System/AI/In-Game/Category/Sound';
import * as AbigaySynth from '@/src/Characters/Poodles/Abigay_Rose_Kone/Sounds/Synthesizer';
import * as AnninneAmeliaSynth from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus/Sounds/Synthesizer';
import * as AbigailSynth from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta/Sounds/Synthesizer';
import * as DymondSynth from '@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds/Sounds/Synthesizer';
import * as ClassicWhitePoodleSynth from '@/src/Characters/Poodles/Classic/White_Poodle/Sounds/Synthesizer';
import { disambiguatePoodle } from '@/src/System/Registry/Characters/Poodles/Disambiguation';
import { SPATIAL_LISTENER_CENTER } from '@/src/System/Sound/Panner/General';
import { createUnified64BitBarkBuffer } from './Synthesis64Bit';

export { createUnified64BitBarkBuffer } from './Synthesis64Bit';
export * from './Synthesis64Bit';

const SYNTH_BARK_CLEANUP_MS = 1400;

const MAX_BARK_BUFFER_CACHE = 16;
const barkBufferCacheByCtx = new WeakMap<AudioContext, Map<string, AudioBuffer>>();

function getOrCreateCached64BitBarkBuffer(
  ctx: AudioContext,
  animal: string,
  type: 'Generic' | 'BOW' | 'Classic_A' | 'Classic_AA',
  disableInternalEcho: boolean,
  isInternalReverbEnabled: boolean,
  disableDescendingPitch: boolean
): AudioBuffer {
  if (!Number.isFinite(ctx.sampleRate) || ctx.sampleRate <= 0) {
    throw new Error('[Zero-Fallback Alert] Invalid AudioContext.sampleRate for 64-bit bark synthesis.');
  }
  const sampleRate = Math.round(ctx.sampleRate);
  const cacheKey = `${sampleRate}|${animal}|${type}|${disableInternalEcho ? 1 : 0}|${isInternalReverbEnabled ? 1 : 0}|${disableDescendingPitch ? 1 : 0}`;

  let ctxCache = barkBufferCacheByCtx.get(ctx);
  if (!ctxCache) {
    ctxCache = new Map<string, AudioBuffer>();
    barkBufferCacheByCtx.set(ctx, ctxCache);
  }

  const cached = ctxCache.get(cacheKey);
  if (cached) {
    // Refresh LRU order
    ctxCache.delete(cacheKey);
    ctxCache.set(cacheKey, cached);
    return cached;
  }

  const data64 = createUnified64BitBarkBuffer(
    sampleRate,
    animal,
    type,
    disableInternalEcho,
    isInternalReverbEnabled,
    disableDescendingPitch
  );

  const frameCount = Math.max(1, data64.length);
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data32 = buffer.getChannelData(0);
  for (let i = 0; i < data64.length; i++) {
    const s = data64[i];
    data32[i] = Number.isFinite(s) ? (s > 1 ? 1 : s < -1 ? -1 : s) : 0;
  }

  if (ctxCache.size >= MAX_BARK_BUFFER_CACHE) {
    const oldestKey = ctxCache.keys().next().value;
    if (oldestKey !== undefined) {
      ctxCache.delete(oldestKey);
    }
  }
  ctxCache.set(cacheKey, buffer);
  return buffer;
}

export function prewarm64BitBarkBuffer(
  contextState: any,
  animal: string,
  barkType: string = ''
): void {
  try {
    if (!contextState || !animal) return;
    contextState.init?.();
    const ctx: AudioContext | undefined = contextState.ctx;
    if (!ctx || !Number.isFinite(ctx.sampleRate) || ctx.sampleRate <= 0) return;

    const normalizedAnimal = animal === 'White Poodle' ? 'Classic White Poodle' : animal;
    const isClassic = normalizedAnimal === 'Classic White Poodle' || animal.includes('Classic');
    const isAllowed =
      normalizedAnimal === 'Abigay Rose Kone' ||
      normalizedAnimal === 'Anninne-Amelia Rose Julisus' ||
      normalizedAnimal === 'Dymond Daisy Qin-Reynolds' ||
      normalizedAnimal === 'Abigail Marigold Kenyatta' ||
      normalizedAnimal === 'Classic White Poodle';
    if (!isAllowed) return;

    const effectiveBarkType = isClassic
      ? (barkType === 'Classic_AA' ? 'Classic_AA' : 'Classic_A')
      : (barkType && barkType !== 'Generic' ? barkType : 'BOW');

    getOrCreateCached64BitBarkBuffer(
      ctx,
      normalizedAnimal,
      effectiveBarkType as any,
      true,
      false,
      false
    );
  } catch {
    // Non-fatal prewarm
  }
}

export function play64BitElegantBark(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  _x: number = 0,
  _y: number = 0,
  _z: number = 0,
  animal: string = '',
  disableInternalEcho: boolean = true,
  isInternalReverbEnabled: boolean = false,
  type: 'Generic' | 'BOW' | 'Classic_A' | 'Classic_AA' = 'BOW',
  disableDescendingPitch: boolean = false,
  onFinished?: () => void,
  scheduledStartTime?: number
) {
  if (!animal) {
    console.warn('[Zero-Fallback Alert] play64BitElegantBark invoked without explicit animal.');
    return null;
  }

  const buffer = getOrCreateCached64BitBarkBuffer(
    ctx,
    animal,
    type,
    disableInternalEcho,
    isInternalReverbEnabled,
    disableDescendingPitch
  );

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
  const panner = createPanner(centerX, centerY, centerZ);

  source.connect(panner);
  panner.connect(sfxGain);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    try { source.onended = null; } catch {}
    try { source.disconnect(); } catch {}
    try { panner.disconnect(); } catch {}
    try { onFinished?.(); } catch {}
  };

  const nowCtx = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
  const startAt = Number.isFinite(scheduledStartTime)
    ? Math.max(nowCtx, scheduledStartTime as number)
    : nowCtx;
  const delayAheadMs = Math.max(0, (startAt - nowCtx) * 1000);

  source.onended = cleanup;
  const safetyMs = Math.max(500, Math.ceil(delayAheadMs + (buffer.duration || 0.6) * 1000) + 450);
  if (typeof setTimeout !== 'undefined') {
    setTimeout(cleanup, safetyMs);
  }

  source.start(startAt);
  return source;
}

export function playPoodleBark(
  contextState: any,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  area: string = '',
  animal: string = '',
  barkType: string = '',
  scheduledStartTime?: number
) {
  try {
    contextState.init();
    const { ctx, sfxGain, reverbDelay } = contextState;
    if (!ctx || !sfxGain) return;
    if (!animal) {
      console.warn('[Zero-Fallback Alert] playPoodleBark invoked without explicit animal identifier.');
      return;
    }

    const resolvedArea = area || contextState.currentArea || '';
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

    // Dynamic acoustic & reverb profile resolution via System/AI/In-Game/Category/Sound for ANY place
    // World coordinates (x, y) are used STRICTLY for acoustic room/coordinate lookup;
    // stereo panning for the mounted poodle stays mathematically centered L+R at SPATIAL_LISTENER_CENTER.
    const acoustics = ReverbProfileAI.resolveBarkAcoustics(resolvedArea, normalizedAnimal, x, y);
    const {
      reverbProfile,
      hasReverb,
      internalReverbEnabled,
    } = acoustics;

    // Only update the global reverb bus when this bark requests an active room reverb profile.
    if (hasReverb) {
      contextState.setReverbProfile(reverbProfile);
    }

    const barkGain = ctx.createGain();
    barkGain.connect(sfxGain);
    if (hasReverb && reverbDelay) {
      barkGain.connect(reverbDelay);
    }

    let barkGainCleaned = false;
    const cleanupBarkGain = () => {
      if (barkGainCleaned) return;
      barkGainCleaned = true;
      try { barkGain.disconnect(); } catch {}
    };

    const disableDescendingPitch = false;
    // Remove built-in synthetic echo after the main elegant bark so scientific environmental
    // reverb profiles govern acoustic reflections cleanly with zero double-echo overlap.
    const disablePostBarkEcho = true;

    // Classic white poodle ALWAYS resolves to authentic classic elegant bark ('Classic_A' / 'Classic_AA'), never modern 'BOW'.
    const effectiveBarkType = isClassic
      ? (barkType === 'Classic_AA' ? 'Classic_AA' : 'Classic_A')
      : (barkType && barkType !== 'Generic' ? barkType : 'BOW');

    const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
    const centeredPannerFactory = () => contextState.createPanner(centerX, centerY, centerZ);

    if (contextState.currentBitMode === '64-bit' || contextState.currentBitMode === '64BIT') {
      play64BitElegantBark(
        ctx,
        barkGain,
        centeredPannerFactory,
        centerX, centerY, centerZ,
        normalizedAnimal,
        disablePostBarkEcho,
        internalReverbEnabled,
        effectiveBarkType as any,
        disableDescendingPitch,
        cleanupBarkGain,
        scheduledStartTime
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
        cleanupBarkGain();
        return;
      }

      const synthFn = synthModule.playElegantBark;
      synthFn(
        ctx,
        barkGain,
        centeredPannerFactory,
        centerX, centerY, centerZ,
        disablePostBarkEcho,
        internalReverbEnabled,
        effectiveBarkType as any,
        disableDescendingPitch
      );

      if (typeof setTimeout !== 'undefined') {
        setTimeout(cleanupBarkGain, SYNTH_BARK_CLEANUP_MS);
      }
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
  area: string = '',
  animal: string = '',
  barkType: string = ''
) {
  if (!animal) {
    console.warn('[Zero-Fallback Alert] playStandardizedElegantBark invoked without explicit animal.');
    return;
  }
  const pData = disambiguatePoodle(animal);
  if (!pData || !pData.isElegant) {
    return;
  }
  return playPoodleBark(contextState, x, y, z, area, animal, barkType);
}

export function playMultipleBarks(
  contextState: any,
  count: number,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  area: string = '',
  animal: string = '',
  barkType: string = ''
) {
  if (!animal) {
    console.warn('[Zero-Fallback Alert] playMultipleBarks invoked without explicit animal.');
    return;
  }
  const safeCount = Math.max(0, Math.floor(count));
  if (safeCount <= 0) return;

  const is64Bit = contextState?.currentBitMode === '64-bit' || contextState?.currentBitMode === '64BIT';
  if (is64Bit) {
    contextState.init?.();
    const ctx: AudioContext | undefined = contextState.ctx;
    if (ctx && Number.isFinite(ctx.currentTime)) {
      const baseTime = ctx.currentTime;
      for (let i = 0; i < safeCount; i++) {
        playPoodleBark(contextState, x, y, z, area, animal, barkType, baseTime + i * 0.4);
      }
      return;
    }
  }

  for (let i = 0; i < safeCount; i++) {
    const delayMs = i * 400;
    if (delayMs === 0) {
      contextState.playPoodleBark(x, y, z, area, animal, barkType);
    } else {
      setTimeout(() => {
        contextState.playPoodleBark(x, y, z, area, animal, barkType);
      }, delayMs);
    }
  }
}

export async function playDymondElegantBark(context: any) {
  const { playElegantBark } = await import('@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds');
  const { ctx, connectSFX, createPanner } = context;
  const [centerX, centerY, centerZ] = SPATIAL_LISTENER_CENTER;
  const centeredPannerFactory =
    typeof createPanner === 'function'
      ? () => createPanner(centerX, centerY, centerZ)
      : undefined;
  playElegantBark(ctx, connectSFX, centeredPannerFactory, centerX, centerY, centerZ, true);
}

export async function playYellowPoodleBark(
  context: SoundContext,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  const { ctx, createPanner, connectSFX, currentReverbProfile } = context;
  if (!ctx) return;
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
  const hasReverb = Boolean(currentReverbProfile && currentReverbProfile.gain > 0);
  connectSFX(panner, hasReverb);
  osc.connect(gain);
  gain.connect(panner);

  const cleanup = () => {
    try { osc.onended = null; } catch {}
    try { osc.disconnect(); } catch {}
    try { gain.disconnect(); } catch {}
    try { panner.disconnect(); } catch {}
  };
  osc.onended = cleanup;

  osc.start(now);
  osc.stop(now + 0.15);
}

export * from './BOW';
export * from './Classic';
