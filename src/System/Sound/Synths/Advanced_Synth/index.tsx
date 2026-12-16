import { ISynth, SynthSurfaceType } from "../I_Synth";
import { playCarpetStep, playCarpetSlide } from "../CarpetAcoustics";

/**
 * Advanced Yamaha Synthesizer
 * Authentic 2-operator Frequency Modulation (FM) sound synthesis engine.
 * Grounded in mathematical acoustics (carrier, modulator, modulation index, harmonic ratio).
 */
export class AdvancedSynth implements ISynth {
  constructor(
    private pannerFactory: (x: number, y: number, z: number) => PannerNode,
    private sfxConnector: (node: AudioNode, hasReverb: boolean) => void
  ) {}

  /**
   * Core Yamaha 2-Operator FM Sound Synthesis Engine
   * Frequency modulation with dynamic envelope scaling, harmonic modulation index, and 3D panning.
   */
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
    const carrier = ctx.createOscillator();
    const carrierGain = ctx.createGain();
    const modulator = ctx.createOscillator();
    const modulatorGain = ctx.createGain();
    const panner = this.pannerFactory(coords[0], coords[1], coords[2]);

    carrier.type = 'sine';
    modulator.type = 'sine';

    carrier.frequency.setValueAtTime(freq, time);
    modulator.frequency.setValueAtTime(freq * modRatio, time);

    modulatorGain.gain.setValueAtTime(modDepth, time);
    modulatorGain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    modulator.connect(modulatorGain);
    modulatorGain.connect(carrier.frequency);
    carrier.connect(carrierGain);
    carrierGain.connect(panner);
    this.sfxConnector(panner, hasReverb);

    carrierGain.gain.setValueAtTime(0, time);
    carrierGain.gain.linearRampToValueAtTime(0.3 * volScale, time + 0.01);
    carrierGain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    modulator.start(time);
    carrier.start(time);
    modulator.stop(time + duration);
    carrier.stop(time + duration);
  }

  /**
   * Damped Yamaha FM + Lowpass Pile Contact for indoor carpets & rugs (zero grass swish)
   */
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
    // Low-index damped FM body representing subfloor-coupled pile compression
    this.playFMSound(
      ctx,
      time,
      Math.max(32, freq * 0.86),
      Math.min(0.16, duration),
      modRatio,
      modDepth * 0.24,
      hasReverb,
      volScale * 0.68
    );
    playCarpetStep(ctx, this.sfxConnector, time, 0.28 * volScale, freq, hasReverb, Math.min(0.11, duration * 0.6));
  }

  /**
   * Authentic Grass Swish Noise Synthesizer (strictly for outdoor/botanical soft terrain)
   */
  public playGrassSwish(ctx: AudioContext, time: number, vol: number): void {
    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1500, time);
    filter.frequency.exponentialRampToValueAtTime(800, time + 0.1);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol * 0.5, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

    const panner = this.pannerFactory(0, 0, 0);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(panner);
    this.sfxConnector(panner, false);

    noise.start(time);
  }

  private resolvePoodleFMProfile(animal: string): {
    gallopOffsets: [number, number, number];
    gallopFreqs: [number, number, number];
    gallopDurations: [number, number, number];
    gallopModDepths: [number, number, number];
    canterOffsets: [number, number, number];
    canterFreqs: [number, number, number];
    trotOffset: number;
    trotFreqs: [number, number];
    walkOffset: number;
    walkFreqs: [number, number];
    slowWalkOffset: number;
    verySlowWalkOffset: number;
    barkBasePitch: number;
  } {
    if (animal === 'Abigail Marigold Kenyatta' || animal === 'Abigail Marigold_Kenyatta') {
      // AA Standardization: 300ms 1-2-3 gallop rhythm & bright agile cadence
      return {
        gallopOffsets: [0, 0.06, 0.15],
        gallopFreqs: [65, 60, 55],
        gallopDurations: [0.16, 0.16, 0.20],
        gallopModDepths: [400, 300, 600],
        canterOffsets: [0, 0.10, 0.20],
        canterFreqs: [68, 62, 56],
        trotOffset: 0.15,
        trotFreqs: [62, 56],
        walkOffset: 0.22,
        walkFreqs: [54, 49],
        slowWalkOffset: 0.36,
        verySlowWalkOffset: 0.50,
        barkBasePitch: 940,
      };
    }
    if (animal === 'Anninne-Amelia Rose Julisus') {
      // Standardized 400ms 1-2-3 rhythm with resonant Anninne-Amelia timbre
      return {
        gallopOffsets: [0, 0.08, 0.20],
        gallopFreqs: [62, 57, 52],
        gallopDurations: [0.20, 0.20, 0.25],
        gallopModDepths: [420, 315, 630],
        canterOffsets: [0, 0.12, 0.24],
        canterFreqs: [66, 60, 54],
        trotOffset: 0.18,
        trotFreqs: [60, 54],
        walkOffset: 0.25,
        walkFreqs: [52, 47],
        slowWalkOffset: 0.40,
        verySlowWalkOffset: 0.55,
        barkBasePitch: 880,
      };
    }
    if (animal === 'Dymond Daisy Qin-Reynolds') {
      // Standardized 400ms 1-2-3 rhythm with deeper warm peach resonance
      return {
        gallopOffsets: [0, 0.08, 0.20],
        gallopFreqs: [58, 53, 48],
        gallopDurations: [0.20, 0.20, 0.25],
        gallopModDepths: [390, 290, 580],
        canterOffsets: [0, 0.12, 0.24],
        canterFreqs: [61, 55, 49],
        trotOffset: 0.18,
        trotFreqs: [56, 50],
        walkOffset: 0.25,
        walkFreqs: [47, 42],
        slowWalkOffset: 0.40,
        verySlowWalkOffset: 0.55,
        barkBasePitch: 860,
      };
    }
    if (animal === 'Classic White Poodle' || animal === 'White Poodle') {
      // Classic Female White Poodle 400ms 1-2-3 gallop & crisp vintage FM profile
      return {
        gallopOffsets: [0, 0.08, 0.20],
        gallopFreqs: [56, 52, 47],
        gallopDurations: [0.19, 0.19, 0.24],
        gallopModDepths: [370, 280, 560],
        canterOffsets: [0, 0.12, 0.24],
        canterFreqs: [62, 56, 50],
        trotOffset: 0.18,
        trotFreqs: [57, 51],
        walkOffset: 0.25,
        walkFreqs: [49, 44],
        slowWalkOffset: 0.40,
        verySlowWalkOffset: 0.55,
        barkBasePitch: 915,
      };
    }
    // Empress Abigay Rose Kone: Iconic 400ms 1-2-3 FM rhythm (preserved baseline)
    return {
      gallopOffsets: [0, 0.08, 0.20],
      gallopFreqs: [60, 55, 50],
      gallopDurations: [0.20, 0.20, 0.25],
      gallopModDepths: [400, 300, 600],
      canterOffsets: [0, 0.12, 0.24],
      canterFreqs: [65, 58, 52],
      trotOffset: 0.18,
      trotFreqs: [58, 52],
      walkOffset: 0.25,
      walkFreqs: [50, 45],
      slowWalkOffset: 0.40,
      verySlowWalkOffset: 0.55,
      barkBasePitch: 900,
    };
  }

  playPoodleGallop(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    const now = ctx.currentTime;
    const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.68 : 0.6;
    const profile = this.resolvePoodleFMProfile(animal);
    const [t0, t1, t2] = profile.gallopOffsets;
    const [f0, f1, f2] = profile.gallopFreqs;
    const [d0, d1, d2] = profile.gallopDurations;
    const [m0, m1, m2] = profile.gallopModDepths;

    if (surfaceType === 'hard') {
      this.playFMSound(ctx, now + t0, f0, d0, 1.4, m0 * volScale, hasReverb);
      this.playFMSound(ctx, now + t1, f1, d1, 1.4, m1 * volScale, hasReverb);
      this.playFMSound(ctx, now + t2, f2, d2, 1.4, m2 * volScale, hasReverb);
    } else if (surfaceType === 'carpet') {
      // Indoor Carpet/Rug: Damped viscoelastic FM steps matching each poodle's exact rhythm (zero grass swish)
      this.playCarpetFMStep(ctx, now + t0, f0, Math.min(0.14, d0 * 0.7), 1.4, m0 * 0.58, hasReverb, volScale * 0.72);
      this.playCarpetFMStep(ctx, now + t1, f1, Math.min(0.14, d1 * 0.7), 1.4, m1 * 0.60, hasReverb, volScale * 0.78);
      this.playCarpetFMStep(ctx, now + t2, f2, Math.min(0.16, d2 * 0.65), 1.4, m2 * 0.50, hasReverb, volScale);
    } else {
      // Outdoor soft terrain: Grassy swish layered with each poodle's preserved gallop rhythm & frequencies
      this.playGrassSwish(ctx, now + t0, 0.28 * volScale);
      this.playGrassSwish(ctx, now + t2, 0.34 * volScale);
      this.playFMSound(ctx, now + t0, f0, d0 * 0.75, 1.4, m0 * 0.6 * volScale, false);
      this.playFMSound(ctx, now + t1, f1, d1 * 0.75, 1.4, m1 * 0.6 * volScale, false);
      this.playFMSound(ctx, now + t2, f2, d2 * 0.80, 1.4, m2 * 0.6 * volScale, false);
    }
  }

  playPoodleWalk(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    const now = ctx.currentTime;
    const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.65 : 0.6;
    const profile = this.resolvePoodleFMProfile(animal);
    const [f0, f1] = profile.walkFreqs;
    const dt = profile.walkOffset;
    if (surfaceType === 'hard') {
      this.playFMSound(ctx, now, f0, 0.25, 1.2, 200 * volScale, hasReverb);
      this.playFMSound(ctx, now + dt, f1, 0.25, 1.2, 250 * volScale, hasReverb);
    } else if (surfaceType === 'carpet') {
      this.playCarpetFMStep(ctx, now, f0, 0.14, 1.2, 120, hasReverb, volScale * 0.75);
      this.playCarpetFMStep(ctx, now + dt, f1, 0.14, 1.2, 140, hasReverb, volScale * 0.85);
    } else {
      this.playGrassSwish(ctx, now, 0.2 * volScale);
      this.playGrassSwish(ctx, now + dt, 0.25 * volScale);
    }
  }

  playPoodleSlowWalk(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    const now = ctx.currentTime;
    const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.65 : 0.6;
    const profile = this.resolvePoodleFMProfile(animal);
    const f0 = Math.max(36, profile.walkFreqs[0] - 2);
    const f1 = Math.max(34, profile.walkFreqs[1] - 2);
    const dt = profile.slowWalkOffset;
    if (surfaceType === 'hard') {
      this.playFMSound(ctx, now, f0, 0.35, 1.15, 180 * volScale, hasReverb);
      this.playFMSound(ctx, now + dt, f1, 0.35, 1.15, 220 * volScale, hasReverb);
    } else if (surfaceType === 'carpet') {
      this.playCarpetFMStep(ctx, now, f0, 0.16, 1.15, 100, hasReverb, volScale * 0.72);
      this.playCarpetFMStep(ctx, now + dt, f1, 0.16, 1.15, 120, hasReverb, volScale * 0.80);
    } else {
      this.playGrassSwish(ctx, now, 0.18 * volScale);
      this.playGrassSwish(ctx, now + dt, 0.22 * volScale);
    }
  }

  playPoodleVerySlowWalk(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    const now = ctx.currentTime;
    const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.65 : 0.6;
    const profile = this.resolvePoodleFMProfile(animal);
    const f0 = Math.max(34, profile.walkFreqs[0] - 5);
    const f1 = Math.max(32, profile.walkFreqs[1] - 5);
    const dt = profile.verySlowWalkOffset;
    if (surfaceType === 'hard') {
      this.playFMSound(ctx, now, f0, 0.45, 1.1, 160 * volScale, hasReverb);
      this.playFMSound(ctx, now + dt, f1, 0.45, 1.1, 200 * volScale, hasReverb);
    } else if (surfaceType === 'carpet') {
      this.playCarpetFMStep(ctx, now, f0, 0.16, 1.1, 90, hasReverb, volScale * 0.68);
      this.playCarpetFMStep(ctx, now + dt, f1, 0.16, 1.1, 110, hasReverb, volScale * 0.76);
    } else {
      this.playGrassSwish(ctx, now, 0.15 * volScale);
      this.playGrassSwish(ctx, now + dt, 0.18 * volScale);
    }
  }

  playPoodleCanter(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    const now = ctx.currentTime;
    const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.68 : 0.6;
    const profile = this.resolvePoodleFMProfile(animal);
    const [t0, t1, t2] = profile.canterOffsets;
    const [f0, f1, f2] = profile.canterFreqs;
    if (surfaceType === 'hard') {
      this.playFMSound(ctx, now + t0, f0, 0.18, 1.6, 350 * volScale, hasReverb);
      this.playFMSound(ctx, now + t1, f1, 0.18, 1.6, 280 * volScale, hasReverb);
      this.playFMSound(ctx, now + t2, f2, 0.22, 1.6, 500 * volScale, hasReverb);
    } else if (surfaceType === 'carpet') {
      this.playCarpetFMStep(ctx, now + t0, f0, 0.13, 1.4, 200, hasReverb, volScale * 0.78);
      this.playCarpetFMStep(ctx, now + t1, f1, 0.13, 1.4, 160, hasReverb, volScale * 0.74);
      this.playCarpetFMStep(ctx, now + t2, f2, 0.15, 1.4, 240, hasReverb, volScale * 0.92);
    } else {
      this.playGrassSwish(ctx, now + t0, 0.25 * volScale);
      this.playGrassSwish(ctx, now + t1, 0.25 * volScale);
      this.playGrassSwish(ctx, now + t2, 0.35 * volScale);
    }
  }

  playPoodleTrot(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    const now = ctx.currentTime;
    const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.66 : 0.6;
    const profile = this.resolvePoodleFMProfile(animal);
    const [f0, f1] = profile.trotFreqs;
    const dt = profile.trotOffset;
    if (surfaceType === 'hard') {
      this.playFMSound(ctx, now, f0, 0.16, 1.3, 300 * volScale, hasReverb);
      this.playFMSound(ctx, now + dt, f1, 0.16, 1.3, 300 * volScale, hasReverb);
    } else if (surfaceType === 'carpet') {
      this.playCarpetFMStep(ctx, now, f0, 0.12, 1.3, 160, hasReverb, volScale * 0.80);
      this.playCarpetFMStep(ctx, now + dt, f1, 0.12, 1.3, 160, hasReverb, volScale * 0.80);
    } else {
      this.playGrassSwish(ctx, now, 0.25 * volScale);
      this.playGrassSwish(ctx, now + dt, 0.25 * volScale);
    }
  }

  playPoodleScoot(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.65 : 0.6;
    const now = ctx.currentTime;

    if (surfaceType === 'soft') {
      this.playGrassSwish(ctx, now, 0.4 * volScale);
      return;
    }

    if (surfaceType === 'carpet') {
      playCarpetSlide(ctx, this.sfxConnector, now, 0.36, hasReverb);
      return;
    }

    // Quick FM slidey scoot
    this.playFMSound(ctx, now, 150, 0.15, 0.8, 400 * volScale, hasReverb);

    // Filtered noise slide component
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseBuffer.length; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1500, now);
    filter.frequency.exponentialRampToValueAtTime(800, now + 0.15);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.05 * volScale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    noise.connect(filter);
    filter.connect(gain);
    const panner = this.pannerFactory(0, 0, 0);
    gain.connect(panner);
    this.sfxConnector(panner, hasReverb);
    noise.start();
  }

  playRunningJumpSound(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    const now = ctx.currentTime;
    const volScale = surfaceType === 'hard' ? 1.0 : 0.7;

    // Shimmering FM Whoosh (Yamaha dual-operator ramp)
    const carrier = ctx.createOscillator();
    const carrierGain = ctx.createGain();
    const modulator = ctx.createOscillator();
    const modulatorGain = ctx.createGain();
    const panner = this.pannerFactory(0, 0, 0);

    carrier.frequency.setValueAtTime(100, now);
    carrier.frequency.exponentialRampToValueAtTime(800, now + 0.4);

    modulator.frequency.setValueAtTime(250, now);
    modulatorGain.gain.setValueAtTime(1000, now);
    modulatorGain.gain.exponentialRampToValueAtTime(1, now + 0.4);

    modulator.connect(modulatorGain);
    modulatorGain.connect(carrier.frequency);
    carrier.connect(carrierGain);
    carrierGain.connect(panner);
    this.sfxConnector(panner, hasReverb);

    carrierGain.gain.setValueAtTime(0.2 * volScale, now);
    carrierGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    modulator.start(now);
    carrier.start(now);
    modulator.stop(now + 0.4);
    carrier.stop(now + 0.4);
  }

  playJumpSound(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    const volScale = surfaceType === 'hard' ? 1.0 : 0.7;
    // Classic Yamaha FM bell-like jump (Euler harmonic ratio: 2.71828)
    this.playFMSound(ctx, ctx.currentTime, 200, 0.6, 2.71828, 500 * volScale, hasReverb);
  }

  playPoodleThump(
    ctx: AudioContext,
    destination: AudioNode,
    surfaceType: SynthSurfaceType,
    hasReverb: boolean,
    area: string,
    animal: string = 'Abigay Rose Kone'
  ): void {
    const volScale = surfaceType === 'hard' ? 1.0 : surfaceType === 'carpet' ? 0.68 : 0.6;
    if (surfaceType === 'soft') {
      this.playGrassSwish(ctx, ctx.currentTime, 0.4 * volScale);
      return;
    }
    if (surfaceType === 'carpet') {
      this.playCarpetFMStep(ctx, ctx.currentTime, 44, 0.16, 0.5, 220, hasReverb, volScale * 0.9);
      return;
    }
    // Solid Yamaha FM impact
    this.playFMSound(ctx, ctx.currentTime, 45, 0.25, 0.5, 800 * volScale, hasReverb);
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
    const now = ctx.currentTime;
    const basePitch = this.resolvePoodleFMProfile(animal).barkBasePitch;

    // Authentic Yamaha FM Elegant Bark: resonant bell-yip with frequency modulation
    this.playFMSound(ctx, now, basePitch, 0.12, 1.5, 600, hasReverb);
    this.playFMSound(ctx, now + 0.015, basePitch * 0.94, 0.10, 1.5, 450, hasReverb);

    if (!disableInternalEcho) {
      this.playFMSound(ctx, now + 0.15, basePitch, 0.10, 1.5, 200, hasReverb);
      this.playFMSound(ctx, now + 0.30, basePitch, 0.08, 1.5, 100, hasReverb);
    }
  }
}

