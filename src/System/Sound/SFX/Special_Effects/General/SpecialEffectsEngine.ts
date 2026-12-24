/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Sound/SFX/Special_Effects/General/SpecialEffectsEngine.ts
 *
 * Scientific Multi-Surface Acoustic Special Effects Engine.
 * Supports 8-bit, 16-bit, 32-bit, and 64-bit multi-system rendering for surface interactions.
 * Grounded in physical acoustic friction, resonance, and material reflection.
 */

import { AcousticStabilizer, SurfaceImpactResonance } from '@/src/System/Engine/Science/Acoustics';
import { BitDepthMode, SurfaceAcousticProfile, LayeredSurfaceFXOptions } from './Types';
import { PHYSICAL_SURFACE_PROFILES } from './SurfaceProfiles';

const SORTED_SURFACE_PROFILES = Object.entries(PHYSICAL_SURFACE_PROFILES).sort(
  ([a], [b]) => b.length - a.length
);

const NOISE_POOL_DURATION_SEC = 0.5;
const noisePoolByCtx = new WeakMap<AudioContext, Map<string, AudioBuffer>>();
let noiseOffsetCounter = 0;

function getPooledNoiseBuffer(
  ctx: AudioContext,
  bitDepth: BitDepthMode
): { buffer: AudioBuffer; offset: number } {
  const sampleRate = Math.max(8000, Math.round(ctx.sampleRate || 44100));
  const quantizedKey = bitDepth < 32 ? `${sampleRate}|${bitDepth}` : `${sampleRate}|f64`;

  let ctxPool = noisePoolByCtx.get(ctx);
  if (!ctxPool) {
    ctxPool = new Map<string, AudioBuffer>();
    noisePoolByCtx.set(ctx, ctxPool);
  }

  let buffer = ctxPool.get(quantizedKey);
  if (!buffer) {
    const samples = Math.max(1024, Math.floor(sampleRate * NOISE_POOL_DURATION_SEC));
    buffer = ctx.createBuffer(1, samples, sampleRate);
    const data = buffer.getChannelData(0);
    const quantSteps = Math.pow(2, bitDepth > 16 ? 16 : bitDepth) - 1;
    // Deterministic Xorshift32 PRNG for reproducible, zero-bias broadband texture
    let seed = (0x9e3779b9 ^ (bitDepth * 2654435761)) >>> 0;
    for (let i = 0; i < samples; i++) {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      let sample = (seed >>> 0) / 2147483648.0 - 1.0;
      if (bitDepth < 32) {
        sample = Math.round(sample * quantSteps) / quantSteps;
      }
      data[i] = AcousticStabilizer.flushDenormal(sample);
    }
    ctxPool.set(quantizedKey, buffer);
  }

  // Golden-ratio phase advance avoids audible looping correlation across consecutive steps
  noiseOffsetCounter = (noiseOffsetCounter + 1) & 0xffff;
  const maxSafeOffset = Math.max(0, NOISE_POOL_DURATION_SEC - 0.22);
  const offset = maxSafeOffset > 0
    ? ((noiseOffsetCounter * 0.618033988749895) % 1) * maxSafeOffset
    : 0;

  return { buffer, offset };
}

export class SpecialEffectsEngine {
  // Resolves the precise acoustic profile for any given location and surface
  public resolveSurfaceProfile(surfaceName: string): SurfaceAcousticProfile {
    const key = (surfaceName || 'soil').toLowerCase().replace(/[\s-]/g, '_');
    if (PHYSICAL_SURFACE_PROFILES[key]) return PHYSICAL_SURFACE_PROFILES[key];
    for (const [id, profile] of SORTED_SURFACE_PROFILES) {
      if (key.includes(id)) return profile;
    }
    if (key.includes('cowhide')) return PHYSICAL_SURFACE_PROFILES.cowhide_rug;
    if (key.includes('rug')) return PHYSICAL_SURFACE_PROFILES.rug;
    if (key.includes('tatami')) return PHYSICAL_SURFACE_PROFILES.tatami;
    if (key.includes('carpet')) return PHYSICAL_SURFACE_PROFILES.carpet;
    if (key.includes('marble')) return PHYSICAL_SURFACE_PROFILES.marble;
    if (key.includes('tile') || key.includes('foyer')) return PHYSICAL_SURFACE_PROFILES.ceramic_tile;
    if (key.includes('wood') || key.includes('deck')) return PHYSICAL_SURFACE_PROFILES.hardwood;
    if (key.includes('street') || key.includes('road')) return PHYSICAL_SURFACE_PROFILES.asphalt;
    if (key.includes('slate')) return PHYSICAL_SURFACE_PROFILES.slate;
    if (key.includes('basalt')) return PHYSICAL_SURFACE_PROFILES.basalt;
    if (key.includes('limestone')) return PHYSICAL_SURFACE_PROFILES.limestone;
    if (key.includes('granite')) return PHYSICAL_SURFACE_PROFILES.granite;
    if (key.includes('stone') || key.includes('rock')) return PHYSICAL_SURFACE_PROFILES.stone;
    if (key.includes('dirt') || key.includes('loam')) return PHYSICAL_SURFACE_PROFILES.dirt;
    return PHYSICAL_SURFACE_PROFILES.soil;
  }

  // Play a multi-system blended surface impact effect with anti-spike protection
  public playSurfaceInteraction(
    ctx: AudioContext,
    target: AudioNode,
    surfaceName: string,
    time: number,
    bitDepth: BitDepthMode = 32,
    volume: number = 0.5
  ): void {
    const profile = this.resolveSurfaceProfile(surfaceName);
    const now = time || ctx.currentTime;
    const finalVol = AcousticStabilizer.applySoftKneeLimiter(
      (volume * 1.125) * (1 - profile.damping * 0.2),
      0.85
    );

    // Low Frequency Thud (Oscillator)
    const thudOsc = ctx.createOscillator();
    const thudGain = ctx.createGain();

    thudOsc.type = bitDepth <= 16 ? 'square' : 'triangle';
    const baseFreq = AcousticStabilizer.clampNyquistFrequency(
      profile.thudFrequency * profile.frictionPitch,
      ctx.sampleRate
    );
    thudOsc.frequency.setValueAtTime(baseFreq, now);
    thudOsc.frequency.exponentialRampToValueAtTime(Math.max(24, baseFreq * 0.25), now + 0.12);

    thudGain.gain.setValueAtTime(0.001, now);
    thudGain.gain.linearRampToValueAtTime(Math.max(0.002, finalVol * 0.6), now + 0.005);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    thudOsc.connect(thudGain);
    thudGain.connect(target);

    thudOsc.start(now);
    thudOsc.stop(now + 0.15);

    // High Frequency Friction Texture (Pooled Filtered Noise — zero per-step allocation)
    const noiseLength = 0.08;
    const { buffer, offset: noiseOffset } = getPooledNoiseBuffer(ctx, bitDepth);
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;

    const isTextile = SurfaceImpactResonance.isTextileSurface(profile.surfaceId);
    const filter = ctx.createBiquadFilter();
    filter.type = isTextile ? 'lowpass' : 'bandpass';
    filter.frequency.setValueAtTime(
      AcousticStabilizer.clampNyquistFrequency(
        isTextile
          ? Math.min(380, profile.crunchFrequency * profile.frictionPitch)
          : profile.crunchFrequency * profile.frictionPitch,
        ctx.sampleRate
      ),
      now
    );
    filter.Q.setValueAtTime(isTextile ? 0.72 : bitDepth === 64 ? 3.4 : 3.0, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(
      Math.max(0.002, finalVol * (isTextile ? 0.22 : 0.5 * profile.resonance)),
      now + (isTextile ? 0.006 : 0.003)
    );
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + noiseLength);

    noiseSource.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(target);

    noiseSource.start(now, noiseOffset, noiseLength + 0.01);
    noiseSource.stop(now + noiseLength + 0.01);
  }

  /**
   * Subtle 64-bit layered rug/carpet/subfloor texture layer designed to sit gently beneath
   * crafted ClassicSynth / AdvancedSynth poodle voices without altering their rhythms or timbres.
   */
  public playLayeredSurfaceInteraction(
    ctx: AudioContext,
    target: AudioNode,
    options: LayeredSurfaceFXOptions
  ): void {
    const bitDepth = options.bitDepth ?? 64;
    const now = options.time ?? ctx.currentTime;
    const coupled = SurfaceImpactResonance.getLayeredProfile(
      options.topSurface,
      options.substrateSurface,
      options.substrateCoupling ?? 0.24
    );

    const fiberGainAmt = AcousticStabilizer.clampFinite(options.fiberTextureGain ?? 0.11, 0.02, 0.28, 0.11);
    const substrateGainAmt = AcousticStabilizer.clampFinite(options.substrateThudGain ?? 0.14, 0.03, 0.35, 0.14);

    // 1. Subfloor / Substrate Resonance Thud (e.g., solid ceramic tile or hardwood beneath a rug)
    if (options.substrateSurface || !coupled.isHardSurface) {
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      const targetSubFreq = options.substrateResonanceFreq ?? coupled.fundamentalFreqHz;
      const subFreq = AcousticStabilizer.clampNyquistFrequency(
        targetSubFreq * 0.72,
        ctx.sampleRate
      );
      subOsc.type = bitDepth <= 16 ? 'triangle' : 'sine';
      subOsc.frequency.setValueAtTime(subFreq, now);
      subOsc.frequency.exponentialRampToValueAtTime(Math.max(28, subFreq * 0.42), now + 0.07);

      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(substrateGainAmt, now + 0.006);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

      subOsc.connect(subGain);
      subGain.connect(target);
      subOsc.start(now);
      subOsc.stop(now + 0.085);

      // Substrate solid mechanical firmness reaction for hard subfloors (ceramic_tile, hardwood, stone)
      if (options.substrateSurface && coupled.restitution > 0.32) {
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();
        const clickFreq = AcousticStabilizer.clampNyquistFrequency(
          (options.substrateResonanceFreq ?? 265) * 1.2,
          ctx.sampleRate
        );
        clickOsc.type = 'triangle';
        clickOsc.frequency.setValueAtTime(clickFreq, now);
        clickOsc.frequency.exponentialRampToValueAtTime(Math.max(40, clickFreq * 0.32), now + 0.025);

        const clickGainAmt = substrateGainAmt * 0.32;
        clickGain.gain.setValueAtTime(0.0005, now);
        clickGain.gain.linearRampToValueAtTime(clickGainAmt, now + 0.003);
        clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

        clickOsc.connect(clickGain);
        clickGain.connect(target);
        clickOsc.start(now);
        clickOsc.stop(now + 0.03);
      }
    }

    // 2. Top Surface Micro-Friction Brush (pooled buffer — zero per-step allocation)
    const texDuration = Math.max(0.025, Math.min(0.065, coupled.decayTimeSeconds * 1.4));
    const { buffer: texBuffer, offset: texOffset } = getPooledNoiseBuffer(ctx, bitDepth);
    const src = ctx.createBufferSource();
    src.buffer = texBuffer;

    const isTopTextile = Boolean(coupled.isTextile || SurfaceImpactResonance.isTextileSurface(options.topSurface));
    const filter = ctx.createBiquadFilter();
    filter.type = coupled.isHardSurface ? 'highpass' : isTopTextile ? 'lowpass' : 'bandpass';
    filter.frequency.setValueAtTime(
      AcousticStabilizer.clampNyquistFrequency(
        isTopTextile ? Math.min(340, coupled.transientFreqHz) : coupled.transientFreqHz,
        ctx.sampleRate
      ),
      now
    );
    filter.Q.setValueAtTime(
      isTopTextile ? 0.7 : Math.max(0.9, Math.min(4.5, coupled.qFactor * 0.55)),
      now
    );

    const texGain = ctx.createGain();
    const effectiveFiberGain = isTopTextile ? fiberGainAmt * 0.65 : fiberGainAmt;
    texGain.gain.setValueAtTime(0.0008, now);
    texGain.gain.linearRampToValueAtTime(effectiveFiberGain, now + (isTopTextile ? 0.007 : 0.004));
    texGain.gain.exponentialRampToValueAtTime(0.0001, now + texDuration);

    src.connect(filter);
    filter.connect(texGain);
    texGain.connect(target);
    src.start(now, texOffset, texDuration + 0.01);
    src.stop(now + texDuration + 0.01);
  }

  /**
   * Additive Surface-Aware Quadruped Landing Synthesizer.
   * Sits smoothly beneath the preserved crafted ClassicSynth / AdvancedSynth `playPoodleThump`
   * without modifying crafted jump, running-jump, or movement voices.
   *
   * Synthesizes:
   *  - Phase 1 (t = 0): Forelimb structural modal body across ALL 32 surfaces (including bare
   *    hard slabs), impedance-coupled subfloor thud, and Hertzian contact transient.
   *  - Phase 2 (t = hindlimbDelaySec): Hindlimb stabilization resonance + Coulomb tangential
   *    braking shear, low-friction micro-skid (ice/marble/tile), and granular scatter bursts
   *    (gravel/sand/dirt/mulch/soil/snow).
   */
  public playSurfaceAwareLanding(
    ctx: AudioContext,
    target: AudioNode,
    options: import('./Types').SurfaceAwareLandingFXOptions
  ): void {
    const { plan, reverbTarget } = options;
    if (!ctx || !target || !plan) return;

    const bitDepth = options.bitDepth ?? 64;
    const now = Number.isFinite(options.time) ? (options.time as number) : ctx.currentTime;
    const sampleRate = ctx.sampleRate || 44100;

    // Unified landing bus with optional Eyring-Norris room reverb send
    const landingBus = ctx.createGain();
    landingBus.gain.setValueAtTime(1.0, now);
    landingBus.connect(target);

    if (reverbTarget && plan.reverbSendGain > 0.005) {
      const sendGain = ctx.createGain();
      sendGain.gain.setValueAtTime(AcousticStabilizer.clampFinite(plan.reverbSendGain, 0, 0.48, 0), now);
      landingBus.connect(sendGain);
      sendGain.connect(reverbTarget);
    }

    // Reuse pooled quantized noise buffer across all landing transients (zero per-landing allocation)
    const { buffer: sharedNoiseBuffer } = getPooledNoiseBuffer(ctx, bitDepth);

    const triggerModalBody = (
      startTime: number,
      freqHz: number,
      decaySec: number,
      gainAmt: number,
      addOvertone: boolean
    ) => {
      const safeGain = AcousticStabilizer.applySoftKneeLimiter(gainAmt, 0.28, 0.34);
      if (safeGain <= 0.002) return;

      const safeFreq = AcousticStabilizer.clampNyquistFrequency(freqHz, sampleRate);
      const safeDecay = AcousticStabilizer.clampFinite(decaySec, 0.028, 0.16, 0.055);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type =
        bitDepth <= 16
          ? 'triangle'
          : plan.materialCategory === 'timber' || plan.materialCategory === 'metallic'
          ? 'triangle'
          : 'sine';
      osc.frequency.setValueAtTime(safeFreq, startTime);
      // Natural flexural slab pitch drop as contact patch unloads
      const pitchEndRatio = plan.isHardSurface ? 0.62 : 0.44;
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(28, safeFreq * pitchEndRatio),
        startTime + safeDecay
      );

      gain.gain.setValueAtTime(0.0005, startTime);
      gain.gain.linearRampToValueAtTime(safeGain, startTime + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDecay + 0.01);

      osc.connect(gain);
      gain.connect(landingBus);
      osc.start(startTime);
      osc.stop(startTime + safeDecay + 0.018);

      // Subtle second structural bending mode for metallic grates, crystalline slabs, & timber decks
      if (
        addOvertone &&
        (plan.materialCategory === 'metallic' ||
          plan.materialCategory === 'crystalline' ||
          plan.materialCategory === 'timber')
      ) {
        const modeRatio =
          plan.materialCategory === 'metallic'
            ? 2.756 // clamped bar/grate 2nd bending mode
            : plan.materialCategory === 'timber'
            ? 1.88 // orthotropic wood plate mode
            : 2.24; // rigid ceramic/marble slab mode
        const overtoneFreq = AcousticStabilizer.clampNyquistFrequency(safeFreq * modeRatio, sampleRate);
        const overtoneOsc = ctx.createOscillator();
        const overtoneGain = ctx.createGain();
        overtoneOsc.type = 'sine';
        overtoneOsc.frequency.setValueAtTime(overtoneFreq, startTime);
        overtoneOsc.frequency.exponentialRampToValueAtTime(
          Math.max(45, overtoneFreq * 0.78),
          startTime + safeDecay * 0.65
        );

        const overtoneLevel = safeGain * (plan.materialCategory === 'metallic' ? 0.42 : 0.28);
        overtoneGain.gain.setValueAtTime(0.0004, startTime);
        overtoneGain.gain.linearRampToValueAtTime(overtoneLevel, startTime + 0.0025);
        overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDecay * 0.7);

        overtoneOsc.connect(overtoneGain);
        overtoneGain.connect(landingBus);
        overtoneOsc.start(startTime);
        overtoneOsc.stop(startTime + safeDecay * 0.75 + 0.01);
      }
    };

    const triggerContactTransient = (
      startTime: number,
      centerFreqHz: number,
      durationSec: number,
      qVal: number,
      gainAmt: number,
      filterType: BiquadFilterType
    ) => {
      const safeGain = AcousticStabilizer.applySoftKneeLimiter(gainAmt, 0.24, 0.30);
      if (safeGain <= 0.002) return;

      const dur = AcousticStabilizer.clampFinite(durationSec, 0.018, NOISE_POOL_DURATION_SEC - 0.01, 0.045);
      const src = ctx.createBufferSource();
      src.buffer = sharedNoiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(
        AcousticStabilizer.clampNyquistFrequency(centerFreqHz, sampleRate),
        startTime
      );
      filter.Q.setValueAtTime(AcousticStabilizer.clampFinite(qVal, 0.5, 8.0, 1.4), startTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0005, startTime);
      gain.gain.linearRampToValueAtTime(safeGain, startTime + (plan.isTextile ? 0.006 : 0.003));
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(landingBus);
      src.start(startTime, 0, dur + 0.01);
      src.stop(startTime + dur + 0.015);
    };

    const primaryFilterType: BiquadFilterType = plan.isTextile
      ? 'lowpass'
      : plan.isHardSurface
      ? 'bandpass'
      : 'bandpass';

    // =========================================================================
    // PHASE 1: FORELIMB PRIMARY TOUCHDOWN (t = now)
    // =========================================================================
    triggerModalBody(
      now,
      plan.forelimbModalFreqHz,
      plan.forelimbModalDecaySec,
      plan.forelimbModalGain,
      true
    );

    // Impedance-coupled subfloor substrate resonance thud (e.g., tile/hardwood beneath rug/carpet, or deep earth)
    if (plan.substrateSurfaceId || !plan.isHardSurface) {
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      const subFreq = AcousticStabilizer.clampNyquistFrequency(
        plan.substrateResonanceFreqHz * 0.68,
        sampleRate
      );
      subOsc.type = bitDepth <= 16 ? 'triangle' : 'sine';
      subOsc.frequency.setValueAtTime(subFreq, now);
      subOsc.frequency.exponentialRampToValueAtTime(Math.max(26, subFreq * 0.42), now + 0.085);

      const safeSubGain = AcousticStabilizer.applySoftKneeLimiter(plan.substrateThudGain, 0.24, 0.30);
      subGain.gain.setValueAtTime(0.0006, now);
      subGain.gain.linearRampToValueAtTime(safeSubGain, now + 0.006);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.092);

      subOsc.connect(subGain);
      subGain.connect(landingBus);
      subOsc.start(now);
      subOsc.stop(now + 0.10);
    }

    // Forelimb Hertzian contact transient
    triggerContactTransient(
      now,
      plan.forelimbTransientFreqHz,
      Math.max(0.028, Math.min(0.072, plan.forelimbModalDecaySec * 0.9)),
      plan.isTextile ? 0.72 : Math.min(4.2, plan.forelimbModalQ * 0.55),
      plan.forelimbTransientGain,
      primaryFilterType
    );

    // =========================================================================
    // PHASE 2: QUADRUPED HINDLIMB STABILIZATION (t = now + hindlimbDelaySec)
    // =========================================================================
    const hindTime = now + plan.hindlimbDelaySec;
    triggerModalBody(
      hindTime,
      plan.hindlimbModalFreqHz,
      plan.forelimbModalDecaySec * 0.82,
      plan.hindlimbModalGain,
      false
    );
    triggerContactTransient(
      hindTime,
      plan.forelimbTransientFreqHz * 0.92,
      Math.max(0.024, Math.min(0.062, plan.forelimbModalDecaySec * 0.78)),
      plan.isTextile ? 0.7 : Math.min(3.6, plan.forelimbModalQ * 0.48),
      plan.hindlimbTransientGain,
      primaryFilterType
    );

    // =========================================================================
    // TANGENTIAL COULOMB BRAKING SHEAR, MICRO-SKID & GRANULAR PARTICLE SCATTER
    // =========================================================================
    if (plan.shearGain > 0.004) {
      const shearStart = now + plan.hindlimbDelaySec * 0.42;
      triggerContactTransient(
        shearStart,
        plan.shearFilterFreqHz,
        plan.shearDurationSec,
        plan.shearFilterQ,
        plan.shearGain,
        plan.isTextile ? 'lowpass' : 'bandpass'
      );
    }

    // Low-friction hard micro-skid arrest (ice, polished marble, glazed ceramic tile)
    if (plan.skidGain > 0.005) {
      const skidStart = now + plan.hindlimbDelaySec * 0.35;
      const skidDur = Math.max(0.035, Math.min(0.11, plan.shearDurationSec * 0.85));
      const skidSrc = ctx.createBufferSource();
      skidSrc.buffer = sharedNoiseBuffer;

      const skidFilter = ctx.createBiquadFilter();
      skidFilter.type = 'bandpass';
      skidFilter.frequency.setValueAtTime(
        AcousticStabilizer.clampNyquistFrequency(plan.skidFreqHz, sampleRate),
        skidStart
      );
      skidFilter.frequency.exponentialRampToValueAtTime(
        AcousticStabilizer.clampNyquistFrequency(plan.skidFreqHz * 0.68, sampleRate),
        skidStart + skidDur
      );
      skidFilter.Q.setValueAtTime(4.2, skidStart);

      const skidGainNode = ctx.createGain();
      skidGainNode.gain.setValueAtTime(0.0004, skidStart);
      skidGainNode.gain.linearRampToValueAtTime(plan.skidGain, skidStart + 0.008);
      skidGainNode.gain.exponentialRampToValueAtTime(0.0001, skidStart + skidDur);

      skidSrc.connect(skidFilter);
      skidFilter.connect(skidGainNode);
      skidGainNode.connect(landingBus);
      skidSrc.start(skidStart, 0, skidDur + 0.01);
      skidSrc.stop(skidStart + skidDur + 0.015);
    }

    // Loose granular particle scatter micro-clicks (gravel, mulch, dirt, sand, soil, snow)
    if (plan.granularScatterCount > 0 && plan.granularScatterGain > 0.004) {
      for (let g = 0; g < plan.granularScatterCount; g++) {
        const progress = (g + 1) / (plan.granularScatterCount + 1);
        const grainTime = now + 0.014 + progress * (plan.hindlimbDelaySec + plan.shearDurationSec * 0.75);
        const grainFreq = plan.forelimbTransientFreqHz * (0.85 + 0.42 * ((g * 0.6180339) % 1));
        const grainGain = plan.granularScatterGain * (1.0 - 0.35 * progress);
        triggerContactTransient(
          grainTime,
          grainFreq,
          0.022,
          2.4,
          grainGain,
          'bandpass'
        );
      }
    }
  }
}

export const specialEffectsEngine = new SpecialEffectsEngine();
