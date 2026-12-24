/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ISynth, SynthSurfaceType } from "../I_Synth";
import { playCarpetStep, playCarpetSlide } from "../CarpetAcoustics";
import * as AbigaySynth from "../../../../Characters/Poodles/Abigay_Rose_Kone/Sounds/Synthesizer";
import * as AnninneAmeliaSynth from "../../../../Characters/Poodles/Anninne-Amelia_Rose_Julisus/Sounds/Synthesizer";
import * as DymondSynth from "../../../../Characters/Poodles/Dymond_Daisy_Qin-Reynolds/Sounds/Synthesizer";
import * as AbigailSynth from "../../../../Characters/Poodles/Abigail_Marigold_Kenyatta/Sounds/Synthesizer";
import * as ClassicWhitePoodleSynth from "../../../../Characters/Poodles/Classic/White_Poodle/Sounds/Synthesizer";

/**
 * Classic Synth
 * Standard 8-bit inspired but refined synthesis for the Poodle Ride Adventure.
 * Zero-Fallback Policy: Every crafted poodle and Classic Female White Poodle
 * resolves explicitly to its own authentic gait signature.
 */
export class ClassicSynth implements ISynth {
  constructor(
    private pannerFactory: (x: number, y: number, z: number) => PannerNode,
    private sfxConnector: (node: AudioNode, hasReverb: boolean) => void
  ) {}

  private playThump(ctx: AudioContext, startTime: number, volume: number, freq: number, hasReverb: boolean) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, startTime + 0.1);
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);
    osc.connect(gain);
    this.sfxConnector(gain, hasReverb);
    osc.start(startTime);
    osc.stop(startTime + 0.1);
  }

  private isClassicWhitePoodle(animal: string): boolean {
    return animal === 'Classic White Poodle' || animal === 'White Poodle';
  }

  private isAbigail(animal: string): boolean {
    return animal === 'Abigail Marigold Kenyatta' || animal === 'Abigail Marigold_Kenyatta';
  }

  private isBabylonianIsolated(animal: string): boolean {
    return (
      animal === 'Olga-Olivia' ||
      animal === 'Chloe Joseph Gray-Michaels' ||
      animal === 'Priscilla'
    );
  }

  playPoodleGallop(ctx: AudioContext, destination: AudioNode, surfaceType: SynthSurfaceType, hasReverb: boolean, area: string, animal: string = 'Abigay Rose Kone'): void {
    if (this.isBabylonianIsolated(animal)) return;
    if (animal === 'Anninne-Amelia Rose Julisus') {
      AnninneAmeliaSynth.playAnninneAmeliasGallop(ctx, this.sfxConnector, surfaceType, hasReverb, area);
    } else if (this.isAbigail(animal)) {
      AbigailSynth.playAbigailGallop(ctx, this.sfxConnector, surfaceType, hasReverb, area);
    } else if (animal === 'Dymond Daisy Qin-Reynolds') {
      DymondSynth.playDymondGallop(ctx, this.sfxConnector, surfaceType, hasReverb, area);
    } else if (this.isClassicWhitePoodle(animal)) {
      ClassicWhitePoodleSynth.playClassicWhitePoodleGallop(ctx, this.sfxConnector, surfaceType, hasReverb, area);
    } else {
      AbigaySynth.playEmpressAbigaysGallop(ctx, this.sfxConnector, surfaceType, hasReverb, area);
    }
  }

  playPoodleCanter(ctx: AudioContext, destination: AudioNode, surfaceType: SynthSurfaceType, hasReverb: boolean, area: string, animal: string = 'Abigay Rose Kone'): void {
    if (this.isBabylonianIsolated(animal)) return;
    if (animal === 'Anninne-Amelia Rose Julisus') {
      AnninneAmeliaSynth.playAnninneAmeliaCanter(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (this.isAbigail(animal)) {
      AbigailSynth.playCanter(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (animal === 'Dymond Daisy Qin-Reynolds') {
      DymondSynth.playCanter(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (this.isClassicWhitePoodle(animal)) {
      ClassicWhitePoodleSynth.playClassicWhitePoodleCanter(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else {
      AbigaySynth.playCanter(ctx, this.sfxConnector, surfaceType, hasReverb);
    }
  }

  playPoodleTrot(ctx: AudioContext, destination: AudioNode, surfaceType: SynthSurfaceType, hasReverb: boolean, area: string, animal: string = 'Abigay Rose Kone'): void {
    if (this.isBabylonianIsolated(animal)) return;
    if (animal === 'Anninne-Amelia Rose Julisus') {
      AnninneAmeliaSynth.playAnninneAmeliaTrot(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (this.isAbigail(animal)) {
      AbigailSynth.playTrot(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (animal === 'Dymond Daisy Qin-Reynolds') {
      DymondSynth.playTrot(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (this.isClassicWhitePoodle(animal)) {
      ClassicWhitePoodleSynth.playClassicWhitePoodleTrot(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else {
      AbigaySynth.playTrot(ctx, this.sfxConnector, surfaceType, hasReverb);
    }
  }

  playPoodleWalk(ctx: AudioContext, destination: AudioNode, surfaceType: SynthSurfaceType, hasReverb: boolean, area: string, animal: string = 'Abigay Rose Kone'): void {
    if (this.isBabylonianIsolated(animal)) return;
    if (animal === 'Anninne-Amelia Rose Julisus') {
      AnninneAmeliaSynth.playAnninneAmeliaWalk(ctx, this.sfxConnector, surfaceType, hasReverb, area);
    } else if (this.isAbigail(animal)) {
      AbigailSynth.playPoodleWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (animal === 'Dymond Daisy Qin-Reynolds') {
      DymondSynth.playPoodleWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (this.isClassicWhitePoodle(animal)) {
      ClassicWhitePoodleSynth.playClassicWhitePoodleWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else {
      AbigaySynth.playNyhabinghiWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    }
  }

  playPoodleSlowWalk(ctx: AudioContext, destination: AudioNode, surfaceType: SynthSurfaceType, hasReverb: boolean, area: string, animal: string = 'Abigay Rose Kone'): void {
    if (this.isBabylonianIsolated(animal)) return;
    if (animal === 'Anninne-Amelia Rose Julisus') {
      AnninneAmeliaSynth.playAnninneAmeliaSlowWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (this.isAbigail(animal)) {
      AbigailSynth.playSlowWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (animal === 'Dymond Daisy Qin-Reynolds') {
      DymondSynth.playSlowWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (this.isClassicWhitePoodle(animal)) {
      ClassicWhitePoodleSynth.playClassicWhitePoodleSlowWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else {
      AbigaySynth.playSlowWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    }
  }

  playPoodleVerySlowWalk(ctx: AudioContext, destination: AudioNode, surfaceType: SynthSurfaceType, hasReverb: boolean, area: string, animal: string = 'Abigay Rose Kone'): void {
    if (this.isBabylonianIsolated(animal)) return;
    if (animal === 'Anninne-Amelia Rose Julisus') {
      AnninneAmeliaSynth.playAnninneAmeliaVerySlowWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (this.isAbigail(animal)) {
      AbigailSynth.playVerySlowWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (animal === 'Dymond Daisy Qin-Reynolds') {
      DymondSynth.playVerySlowWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else if (this.isClassicWhitePoodle(animal)) {
      ClassicWhitePoodleSynth.playClassicWhitePoodleVerySlowWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    } else {
      AbigaySynth.playVerySlowWalk(ctx, this.sfxConnector, surfaceType, hasReverb);
    }
  }

  playPoodleScoot(ctx: AudioContext, destination: AudioNode, surfaceType: SynthSurfaceType, hasReverb: boolean, area: string, animal: string = 'Abigay Rose Kone'): void {
    if (this.isBabylonianIsolated(animal)) return;
    const now = ctx.currentTime;
    if (surfaceType === 'hard') {
      this.playThump(ctx, now, 0.3, 60, hasReverb);
    } else if (surfaceType === 'carpet') {
      playCarpetSlide(ctx, this.sfxConnector, now, 0.34, hasReverb);
    } else {
      this.playGrassSwish(ctx, now, 0.5, hasReverb);
    }
  }

  playRunningJumpSound(ctx: AudioContext, destination: AudioNode, surfaceType: SynthSurfaceType, hasReverb: boolean, area: string, animal: string = 'Abigay Rose Kone'): void {
    if (this.isBabylonianIsolated(animal)) return;
    if (animal === 'Anninne-Amelia Rose Julisus') {
      AnninneAmeliaSynth.playRunningJumpSound(ctx, this.sfxConnector, hasReverb);
    } else if (animal === 'Dymond Daisy Qin-Reynolds') {
      DymondSynth.playRunningJumpSound(ctx, this.sfxConnector, hasReverb);
    } else if (this.isAbigail(animal)) {
      AbigailSynth.playRunningJumpSound(ctx, this.sfxConnector, hasReverb);
    } else if (this.isClassicWhitePoodle(animal)) {
      ClassicWhitePoodleSynth.playClassicWhitePoodleRunningJumpSound(ctx, this.sfxConnector, hasReverb);
    } else {
      AbigaySynth.playRunningJumpSound(ctx, this.sfxConnector, hasReverb);
    }
  }

  playJumpSound(ctx: AudioContext, destination: AudioNode, surfaceType: SynthSurfaceType, hasReverb: boolean, area: string, animal: string = 'Abigay Rose Kone'): void {
    if (this.isBabylonianIsolated(animal)) return;
    if (animal === 'Anninne-Amelia Rose Julisus') {
      AnninneAmeliaSynth.playJumpSound(ctx, this.sfxConnector, hasReverb);
    } else if (animal === 'Dymond Daisy Qin-Reynolds') {
      DymondSynth.playJumpSound(ctx, this.sfxConnector, hasReverb);
    } else if (this.isAbigail(animal)) {
      AbigailSynth.playJumpSound(ctx, this.sfxConnector, hasReverb);
    } else if (this.isClassicWhitePoodle(animal)) {
      ClassicWhitePoodleSynth.playClassicWhitePoodleJumpSound(ctx, this.sfxConnector, hasReverb);
    } else {
      AbigaySynth.playJumpSound(ctx, this.sfxConnector, hasReverb);
    }
  }

  playElegantBark(ctx: AudioContext, destination: AudioNode, surfaceType: SynthSurfaceType, hasReverb: boolean, area: string, disableInternalEcho: boolean): void {
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(400, now);
    osc1.frequency.exponentialRampToValueAtTime(300, now + 0.15);
    osc2.frequency.setValueAtTime(600, now);
    osc2.frequency.exponentialRampToValueAtTime(450, now + 0.15);
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    osc1.connect(gain);
    osc2.connect(gain);
    this.sfxConnector(gain, hasReverb);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.15);
    osc2.stop(now + 0.15);
  }

  playPoodleThump(ctx: AudioContext, destination: AudioNode, surfaceType: SynthSurfaceType, hasReverb: boolean, area: string, animal: string = 'Abigay Rose Kone'): void {
    if (this.isBabylonianIsolated(animal)) return;
    const now = ctx.currentTime;
    if (surfaceType === 'hard') {
      this.playThump(ctx, now, 0.5, 45, hasReverb);
    } else if (surfaceType === 'carpet') {
      playCarpetStep(ctx, this.sfxConnector, now, 0.44, 42, hasReverb, 0.11);
    } else {
      this.playGrassSwish(ctx, now, 0.6, hasReverb);
    }
  }

  private static grassNoisePool = new WeakMap<AudioContext, AudioBuffer>();
  private static grassNoisePhase = 0;

  private playGrassSwish(ctx: AudioContext, startTime: number, volume: number, hasReverb: boolean) {
    let buffer = ClassicSynth.grassNoisePool.get(ctx);
    const poolSec = 0.5;
    if (!buffer) {
      const sampleRate = Math.max(8000, Math.round(ctx.sampleRate || 44100));
      const bufferSize = Math.max(1024, Math.floor(sampleRate * poolSec));
      buffer = ctx.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);
      let seed = 0x27d4eb2f;
      for (let i = 0; i < bufferSize; i++) {
        seed ^= seed << 13;
        seed ^= seed >>> 17;
        seed ^= seed << 5;
        data[i] = (seed >>> 0) / 2147483648.0 - 1.0;
      }
      ClassicSynth.grassNoisePool.set(ctx, buffer);
    }
    ClassicSynth.grassNoisePhase = (ClassicSynth.grassNoisePhase + 1) & 0xffff;
    const dur = 0.2;
    const offset = ((ClassicSynth.grassNoisePhase * 0.618033988749895) % 1) * Math.max(0, poolSec - dur - 0.02);

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const hpFilter = ctx.createBiquadFilter();
    hpFilter.type = 'highpass';
    hpFilter.frequency.setValueAtTime(800, startTime);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, startTime);
    filter.frequency.exponentialRampToValueAtTime(1000, startTime + 0.12);
    filter.Q.setValueAtTime(1.2, startTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(volume * 0.55, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.18);
    noise.connect(hpFilter);
    hpFilter.connect(filter);
    filter.connect(gain);
    this.sfxConnector(gain, hasReverb);
    noise.start(startTime, offset, dur);
    noise.stop(startTime + dur);
  }
}
