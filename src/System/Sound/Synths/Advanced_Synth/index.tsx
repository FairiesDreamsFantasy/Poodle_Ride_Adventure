/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/Synths/Advanced_Synth/index.tsx
 *
 * Advanced Yamaha Synthesizer Entry Point
 * Modular flat synthesis architecture combining FMCore, ReverbAdapter,
 * SFXSynthesizer, and BGMSynthesizer while preserving all sound parameters verbatim.
 */

import { ISynth, SynthSurfaceType } from '../I_Synth';
import { playFMSoundNode, resolvePoodleFMProfile, PoodleFMProfile } from './FMCore';
import {
  playCarpetFMStep as synthesizeCarpetFMStep,
  playGrassSwish as synthesizeGrassSwish,
  playPoodleGallopSFX,
  playPoodleWalkSFX,
  playPoodleSlowWalkSFX,
  playPoodleVerySlowWalkSFX,
  playPoodleCanterSFX,
  playPoodleTrotSFX,
  playPoodleScootSFX,
  playRunningJumpSFX,
  playJumpSFX,
  playPoodleThumpSFX,
  playElegantBarkSFX,
} from './SFXSynthesizer';
import {
  playAdvancedBGMNote,
  playAdvancedBGMSubBass,
  playAdvancedBGMHarmonicChord,
} from './BGMSynthesizer';

export * from './FMCore';
export * from './ReverbAdapter';
export * from './SFXSynthesizer';
export * from './BGMSynthesizer';

export class AdvancedSynth implements ISynth {
  constructor(
    private pannerFactory: (x: number, y: number, z: number) => PannerNode,
    private sfxConnector: (node: AudioNode, hasReverb: boolean) => void
  ) {}

  public playFMSound(
    ctx: AudioContext,
    time: number,
    freq: number,
    duration: number,
    modRatio: number,
    modDepth: number,
    hasReverb: boolean,
    volScale: number = 1.0,
    coords: [number, number, number] = [0, 0, 0]
  ): void {
    playFMSoundNode(
      ctx,
      this.pannerFactory,
      this.sfxConnector,
      time,
      freq,
      duration,
      modRatio,
      modDepth,
      hasReverb,
      volScale,
      coords
    );
  }

  public playCarpetFMStep(
    ctx: AudioContext,
    time: number,
    freq: number,
    duration: number,
    modRatio: number,
    modDepth: number,
    hasReverb: boolean,
    volScale: number = 0.65
  ): void {
    synthesizeCarpetFMStep(
      ctx,
      this.pannerFactory,
      this.sfxConnector,
      time,
      freq,
      duration,
      modRatio,
      modDepth,
      hasReverb,
      volScale
    );
  }

  public playGrassSwish(
    ctx: AudioContext,
    time: number,
    vol: number,
    hasReverb: boolean = false
  ): void {
    synthesizeGrassSwish(ctx, this.pannerFactory, this.sfxConnector, time, vol, hasReverb);
  }

  public resolveFMProfile(animal: string): PoodleFMProfile {
    return resolvePoodleFMProfile(animal);
  }

  private isBabylonianIsolated(animal: string): boolean {
    return (
      animal === 'Olga-Olivia' ||
      animal === 'Chloe Joseph Gray-Michaels' ||
      animal === 'Priscilla'
    );
  }

  playPoodleGallop(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    if (this.isBabylonianIsolated(animal)) return;
    playPoodleGallopSFX(ctx, this.pannerFactory, this.sfxConnector, surfaceType, hasReverb, animal);
  }

  playPoodleWalk(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    if (this.isBabylonianIsolated(animal)) return;
    playPoodleWalkSFX(ctx, this.pannerFactory, this.sfxConnector, surfaceType, hasReverb, animal);
  }

  playPoodleSlowWalk(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    if (this.isBabylonianIsolated(animal)) return;
    playPoodleSlowWalkSFX(ctx, this.pannerFactory, this.sfxConnector, surfaceType, hasReverb, animal);
  }

  playPoodleVerySlowWalk(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    if (this.isBabylonianIsolated(animal)) return;
    playPoodleVerySlowWalkSFX(ctx, this.pannerFactory, this.sfxConnector, surfaceType, hasReverb, animal);
  }

  playPoodleCanter(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    if (this.isBabylonianIsolated(animal)) return;
    playPoodleCanterSFX(ctx, this.pannerFactory, this.sfxConnector, surfaceType, hasReverb, animal);
  }

  playPoodleTrot(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    if (this.isBabylonianIsolated(animal)) return;
    playPoodleTrotSFX(ctx, this.pannerFactory, this.sfxConnector, surfaceType, hasReverb, animal);
  }

  playPoodleScoot(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    if (this.isBabylonianIsolated(animal)) return;
    playPoodleScootSFX(ctx, this.pannerFactory, this.sfxConnector, surfaceType, hasReverb);
  }

  playRunningJumpSound(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    if (this.isBabylonianIsolated(animal)) return;
    playRunningJumpSFX(ctx, this.pannerFactory, this.sfxConnector, surfaceType, hasReverb);
  }

  playJumpSound(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    if (this.isBabylonianIsolated(animal)) return;
    playJumpSFX(ctx, this.pannerFactory, this.sfxConnector, surfaceType, hasReverb);
  }

  playPoodleThump(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    if (this.isBabylonianIsolated(animal)) return;
    playPoodleThumpSFX(ctx, this.pannerFactory, this.sfxConnector, surfaceType, hasReverb);
  }

  playElegantBark(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    disableInternalEcho: boolean,
    animal: string = 'Abigay Rose Kone'
  ): void {
    if (this.isBabylonianIsolated(animal)) return;
    playElegantBarkSFX(
      ctx,
      this.pannerFactory,
      this.sfxConnector,
      hasReverb,
      area,
      disableInternalEcho,
      animal
    );
  }

  playBGMNote(
    ctx: AudioContext,
    freq: number,
    duration: number,
    time: number = ctx.currentTime,
    hasReverb: boolean = false,
    volScale: number = 0.35
  ): void {
    playAdvancedBGMNote(ctx, this.pannerFactory, this.sfxConnector, freq, duration, time, hasReverb, volScale);
  }

  playBGMSubBass(
    ctx: AudioContext,
    fundamentalFreq: number,
    duration: number,
    time: number = ctx.currentTime,
    hasReverb: boolean = false,
    volScale: number = 0.45
  ): void {
    playAdvancedBGMSubBass(ctx, this.pannerFactory, this.sfxConnector, fundamentalFreq, duration, time, hasReverb, volScale);
  }

  playBGMChord(
    ctx: AudioContext,
    frequencies: number[],
    duration: number,
    time: number = ctx.currentTime,
    hasReverb: boolean = true,
    volScale: number = 0.22
  ): void {
    playAdvancedBGMHarmonicChord(ctx, this.pannerFactory, this.sfxConnector, frequencies, duration, time, hasReverb, volScale);
  }
}
