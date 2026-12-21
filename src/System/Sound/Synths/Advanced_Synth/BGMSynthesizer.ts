/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/Synths/Advanced_Synth/BGMSynthesizer.ts
 *
 * Flat Advanced Yamaha FM BGM synthesizer module.
 * Provides pure 2-operator FM harmonic pad, sub-bass, and bell voice helpers
 * aligned with UltraBGMGenerator and ReverbProfileAI acoustics.
 */

import { playFMSoundNode, SynthPannerFactory, SynthSfxConnector } from './FMCore';
import { UltraBGMGenerator, UltraBGMGeneratorInstance } from '../../Ultra-Synthesizer/BGM/General';
import {
  UltraSynthesizerCoordinator,
  UltraSynthesizerCoordinatorInstance,
} from '../../Ultra-Synthesizer/General';

export {
  UltraBGMGenerator,
  UltraBGMGeneratorInstance,
  UltraSynthesizerCoordinator,
  UltraSynthesizerCoordinatorInstance,
};

export function playAdvancedBGMNote(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  freq: number,
  duration: number,
  time: number = ctx.currentTime,
  hasReverb: boolean = false,
  volScale: number = 0.35
): void {
  playFMSoundNode(ctx, pannerFactory, sfxConnector, time, freq, duration, 2.0, 120, hasReverb, volScale);
}

export function playAdvancedBGMSubBass(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  fundamentalFreq: number,
  duration: number,
  time: number = ctx.currentTime,
  hasReverb: boolean = false,
  volScale: number = 0.45
): void {
  const subFreq = UltraBGMGeneratorInstance.getSubBassFrequency(fundamentalFreq);
  playFMSoundNode(ctx, pannerFactory, sfxConnector, time, subFreq, duration, 0.5, 90, hasReverb, volScale);
}

export function playAdvancedBGMHarmonicChord(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
  frequencies: number[],
  duration: number,
  time: number = ctx.currentTime,
  hasReverb: boolean = true,
  volScale: number = 0.22
): void {
  for (const freq of frequencies) {
    playFMSoundNode(ctx, pannerFactory, sfxConnector, time, freq, duration, 1.5, 160, hasReverb, volScale);
  }
}
