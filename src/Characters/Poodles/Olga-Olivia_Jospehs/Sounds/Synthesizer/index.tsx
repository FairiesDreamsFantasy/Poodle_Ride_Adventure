/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Olga-Olivia Jospehs: Synthesizer
 * Babylonian / ordinary real-world poodle sound synthesis — strictly isolated
 * from crafted and classic elegant bark, gallop, and jump sound systems.
 */

import { playOlgaOrdinaryBark, OlgaOrdinaryBarkOptions } from '../Bark';
import {
  OlgaSurfaceKind,
  playOlgaOrdinaryJumpSound,
  playOlgaOrdinaryRunningJumpSound,
  playOlgaOrdinaryLandingThump,
} from '../Jump';
import {
  OLGA_SET_GAIT_PROFILES,
  OlgaSetGaitId,
  OlgaSetGaitProfile,
  resolveOlgaSetGait,
  playOlgaSetGaitStep,
  playOlgaOrdinaryScoot,
} from '../Movement';

export * from '../Bark';
export * from '../Jump';
export * from '../Movement';

export function playPetSound(ctx: AudioContext, sfxGain: GainNode, createPanner: any, x: number, y: number, z: number, volumeMultiplier: number = 1.0) {
    if (!ctx || ctx.state === 'suspended') return;
    const now = ctx.currentTime;
    const panner = createPanner(x, y, z);
    
    // Babylonian Pet Sound: High-frequency noise-based (non-rhythmic)
    const duration = 0.4;
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseBuffer.length; i++) {
      output[i] = (Math.random() * 2 - 1) * (1 - i / noiseBuffer.length);
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(4500, now);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08 * volumeMultiplier, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(panner);
    panner.connect(sfxGain);
    
    noise.start();
}

export function playCollarGraspSound(ctx: AudioContext, sfxGain: GainNode, createPanner: any, x: number, y: number, z: number, volumeMultiplier: number = 1.0) {
    if (!ctx || ctx.state === 'suspended') return;
    const now = ctx.currentTime;
    const panner = createPanner(x, y, z);
    
    // Babylonian Collar Grasp: Sharp, metallic "click" (non-resonant)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);
    
    gain.gain.setValueAtTime(0.12 * volumeMultiplier, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    
    osc.connect(gain);
    gain.connect(panner);
    panner.connect(sfxGain);
    
    osc.start();
    osc.stop(now + 0.1);
}

export function playOrdinaryLeanSound(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: any,
  x: number,
  y: number,
  z: number,
  volumeMultiplier: number = 1.0
) {
  if (!ctx || ctx.state === 'suspended') return;
  const now = ctx.currentTime;
  const panner = createPanner(x, y, z);

  // Ordinary real-world fur/saddle shift rustle (non-crafted)
  const duration = 0.14;
  const buf = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * duration)), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(900, now);
  filter.Q.setValueAtTime(1.2, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.09 * volumeMultiplier, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  src.start(now);
}

export function playOrdinaryReturnUprightSound(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: any,
  x: number,
  y: number,
  z: number,
  volumeMultiplier: number = 1.0
) {
  playOrdinaryLeanSound(ctx, sfxGain, createPanner, x, y, z, volumeMultiplier * 0.85);
}

export function playElegantBark() {
    // SCIENTIFIC MANDATE: Olga-Olivia is Babylonian and MUST NOT use elegant synthesis.
    // This function is a no-op to prevent unauthorized elegant sounds.
    console.warn("[Scientific Warning] Olga-Olivia attempted to use elegant bark synthesis. Action blocked per Zero-Fallback Policy.");
}

/**
 * Isolated ordinary real-world sound dispatcher for Olga-Olivia.
 * Ensures Olga-Olivia NEVER enters ClassicSynth, AdvancedSynth, or crafted/classic poodle pipelines.
 */
export function dispatchOlgaOrdinarySoundMethod(
  method: string,
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  surface: OlgaSurfaceKind,
  hasReverb: boolean,
  reverbDelay: AudioNode | null,
  x: number = 0,
  y: number = 0,
  z: number = 0
): boolean {
  switch (method) {
    case 'playPoodleVerySlowWalk':
    case 'playPoodleSlowWalk':
      playOlgaSetGaitStep(ctx, sfxGain, createPanner, 'Ordinary_Stroll', surface, x, y, z, hasReverb, reverbDelay);
      return true;
    case 'playPoodleWalk':
      playOlgaSetGaitStep(ctx, sfxGain, createPanner, 'Ordinary_Walk', surface, x, y, z, hasReverb, reverbDelay);
      return true;
    case 'playPoodleTrot':
      playOlgaSetGaitStep(ctx, sfxGain, createPanner, 'Ordinary_Trot', surface, x, y, z, hasReverb, reverbDelay);
      return true;
    case 'playPoodleCanter':
    case 'playPoodleGallop':
      playOlgaSetGaitStep(ctx, sfxGain, createPanner, 'Ordinary_Bound', surface, x, y, z, hasReverb, reverbDelay);
      return true;
    case 'playPoodleScoot':
      playOlgaOrdinaryScoot(ctx, sfxGain, createPanner, surface, x, y, z, hasReverb, reverbDelay);
      return true;
    case 'playJumpSound':
      playOlgaOrdinaryJumpSound(ctx, sfxGain, createPanner, surface, x, y, z, hasReverb, reverbDelay);
      return true;
    case 'playRunningJumpSound':
      playOlgaOrdinaryRunningJumpSound(ctx, sfxGain, createPanner, surface, x, y, z, hasReverb, reverbDelay);
      return true;
    case 'playPoodleThump':
      playOlgaOrdinaryLandingThump(ctx, sfxGain, createPanner, surface, x, y, z, hasReverb, reverbDelay);
      return true;
    case 'playOrdinaryBark':
      playOlgaOrdinaryBark(ctx, sfxGain, createPanner, { x, y, z, hasReverb, reverbDelay });
      return true;
    default:
      return false;
  }
}

export type { OlgaOrdinaryBarkOptions, OlgaSurfaceKind, OlgaSetGaitId, OlgaSetGaitProfile };
export { OLGA_SET_GAIT_PROFILES, resolveOlgaSetGait };
