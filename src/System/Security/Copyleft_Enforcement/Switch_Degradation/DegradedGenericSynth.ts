/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Switch_Degradation/DegradedGenericSynth.ts
 *
 * Generic low-complexity WebAudio synthesizer for Nintendo Switch DRM Controlled Degradation.
 * - Sound menu exposes ONLY generic synthesizer presets (excludes all elegant synthesizers:
 *   64-bit, Yamaha FM, AdvancedSynth, Dynamic Reverb).
 * - Keeps Olga-Olivia's and Chloe Joseph Gray-Michaels' exact existing sound systems intact.
 * - Provides generic steel-rumble sliding door audio (NOT crafted sliding door audio).
 */

import {
  playOlgaOrdinaryBark,
  playOlgaSetGaitStep,
  playOlgaOrdinaryJumpSound,
} from '@/src/Characters/Poodles/Olga-Olivia_Jospehs/Sounds/Synthesizer';
import {
  playChloeImitationBark,
  playChloeGallopShortcuts,
} from '@/src/Characters/Poodles/Chloe_Joseph_Gray-Michaels/Sounds/ChloeSounds';
import type {
  DegradedGenericSynthPreset,
  DegradedPoodleName,
} from '../General';

export class DegradedGenericSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private preset: DegradedGenericSynthPreset = 'GENERIC_SQUARE';

  public setGenericSynthPreset(nextPreset: DegradedGenericSynthPreset) {
    this.preset = nextPreset;
  }

  public getGenericSynthPreset(): DegradedGenericSynthPreset {
    return this.preset;
  }

  private getOscillatorType(): OscillatorType {
    switch (this.preset) {
      case 'GENERIC_TRIANGLE':
        return 'triangle';
      case 'GENERIC_PULSE':
        return 'sawtooth';
      case 'GENERIC_SQUARE':
      default:
        return 'square';
    }
  }

  private ensureContext(): { ctx: AudioContext; gain: GainNode } | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.45, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx && this.masterGain ? { ctx: this.ctx, gain: this.masterGain } : null;
  }

  private createFlatPanner(ctx: AudioContext) {
    return (x: number, y: number, z: number): PannerNode => {
      const panner = ctx.createPanner();
      panner.panningModel = 'equalpower';
      panner.setPosition(x, y, z);
      return panner;
    };
  }

  /** Plays Olga-Olivia's or Chloe's exact intact sound system bark. */
  public playPoodleBark(poodle: DegradedPoodleName) {
    const audio = this.ensureContext();
    if (!audio) return;

    if (poodle === 'Olga-Olivia') {
      playOlgaOrdinaryBark(
        audio.ctx,
        audio.gain,
        this.createFlatPanner(audio.ctx),
        { x: 0, y: 0, z: 0, hasReverb: false, reverbDelay: null }
      );
    } else {
      playChloeImitationBark(audio.ctx, audio.gain);
    }
  }

  /** Plays Olga-Olivia's or Chloe's intact step sound + optional generic carriage wheel clack. */
  public playMoveStep(poodle: DegradedPoodleName, isCarriage: boolean) {
    const audio = this.ensureContext();
    if (!audio) return;

    if (poodle === 'Olga-Olivia') {
      playOlgaSetGaitStep(
        audio.ctx,
        audio.gain,
        this.createFlatPanner(audio.ctx),
        'Ordinary_Trot',
        'soft',
        0,
        0,
        0,
        false,
        null
      );
    } else {
      playChloeGallopShortcuts(audio.ctx, audio.gain);
    }

    if (isCarriage) {
      const now = audio.ctx.currentTime;
      const osc = audio.ctx.createOscillator();
      const g = audio.ctx.createGain();
      osc.type = this.getOscillatorType();
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.05);
      g.gain.setValueAtTime(0.07, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(g);
      g.connect(audio.gain);
      osc.start(now);
      osc.stop(now + 0.065);
    }
  }

  /** Plays Olga-Olivia's intact non-crafted jump or generic jump chirp for Chloe. */
  public playDegradedHop(poodle: DegradedPoodleName) {
    const audio = this.ensureContext();
    if (!audio) return;

    if (poodle === 'Olga-Olivia') {
      playOlgaOrdinaryJumpSound(
        audio.ctx,
        audio.gain,
        this.createFlatPanner(audio.ctx),
        'soft',
        0,
        0,
        0,
        false,
        null
      );
      return;
    }

    const now = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const g = audio.ctx.createGain();
    osc.type = this.getOscillatorType();
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(audio.gain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  /** Generic low-fi steel rumble for the gray North sliding doors (NOT crafted sliding doors). */
  public playGenericSteelDoorRumble() {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, gain } = audio;
    const now = ctx.currentTime;
    const duration = 0.65;

    // Raw low-frequency steel rumble noise
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - (i / data.length) * 0.4);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.linearRampToValueAtTime(95, now + duration);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(gain);
    noise.start(now);

    // Metallic rail scrape hum
    const hum = ctx.createOscillator();
    const hGain = ctx.createGain();
    hum.type = 'sawtooth';
    hum.frequency.setValueAtTime(58, now);
    hum.frequency.linearRampToValueAtTime(46, now + duration);
    hGain.gain.setValueAtTime(0.14, now);
    hGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    hum.connect(hGain);
    hGain.connect(gain);
    hum.start(now);
    hum.stop(now + duration + 0.02);
  }

  /** Generic low-fi UI selection beep. */
  public playGenericBeep(freq: number = 440) {
    const audio = this.ensureContext();
    if (!audio) return;
    const now = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const g = audio.ctx.createGain();
    osc.type = this.getOscillatorType();
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(audio.gain);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  /** Generic wall / obstacle bump buzz. */
  public playGenericWallBump() {
    const audio = this.ensureContext();
    if (!audio) return;
    const now = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const g = audio.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.linearRampToValueAtTime(55, now + 0.12);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(audio.gain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /** Generic level clear arpeggio. */
  public playGenericLevelClear() {
    const audio = this.ensureContext();
    if (!audio) return;
    const notes = [330, 392, 523.25];
    const baseNow = audio.ctx.currentTime;
    notes.forEach((n, idx) => {
      const osc = audio.ctx.createOscillator();
      const g = audio.ctx.createGain();
      osc.type = this.getOscillatorType();
      const t = baseNow + idx * 0.09;
      osc.frequency.setValueAtTime(n, t);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(g);
      g.connect(audio.gain);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  /** Generic descending Game Over jingle. */
  public playGenericGameOver() {
    const audio = this.ensureContext();
    if (!audio) return;
    const notes = [392, 349.23, 311.13, 261.63];
    const baseNow = audio.ctx.currentTime;
    notes.forEach((n, idx) => {
      const osc = audio.ctx.createOscillator();
      const g = audio.ctx.createGain();
      osc.type = this.getOscillatorType();
      const t = baseNow + idx * 0.18;
      osc.frequency.setValueAtTime(n, t);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      g.connect(audio.gain);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }
}
