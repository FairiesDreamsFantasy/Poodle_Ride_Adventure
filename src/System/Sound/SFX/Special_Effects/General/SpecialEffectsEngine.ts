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

export class SpecialEffectsEngine {
  // Resolves the precise acoustic profile for any given location and surface
  public resolveSurfaceProfile(surfaceName: string): SurfaceAcousticProfile {
    const key = (surfaceName || 'soil').toLowerCase().replace(/[\s-]/g, '_');
    if (PHYSICAL_SURFACE_PROFILES[key]) return PHYSICAL_SURFACE_PROFILES[key];
    const sortedProfiles = Object.entries(PHYSICAL_SURFACE_PROFILES).sort(
      ([a], [b]) => b.length - a.length
    );
    for (const [id, profile] of sortedProfiles) {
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

    // High Frequency Friction Texture (Filtered Noise)
    const noiseLength = 0.08;
    const bufferSize = Math.max(128, Math.floor(ctx.sampleRate * noiseLength));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    const quantSteps = Math.pow(2, bitDepth > 16 ? 16 : bitDepth) - 1;
    for (let i = 0; i < bufferSize; i++) {
      let sample = Math.random() * 2 - 1;
      if (bitDepth < 32) {
        sample = Math.round(sample * quantSteps) / quantSteps;
      }
      data[i] = AcousticStabilizer.flushDenormal(sample);
    }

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

    noiseSource.start(now);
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

    // 2. Top Surface Micro-Friction Brush (woven rug fibers, grass blades, or tile transient)
    const texDuration = Math.max(0.025, Math.min(0.065, coupled.decayTimeSeconds * 1.4));
    const texSamples = Math.max(96, Math.floor(ctx.sampleRate * texDuration));
    const texBuffer = ctx.createBuffer(1, texSamples, ctx.sampleRate);
    const texData = texBuffer.getChannelData(0);
    const quantSteps = Math.pow(2, bitDepth > 16 ? 16 : bitDepth) - 1;

    for (let i = 0; i < texSamples; i++) {
      let s = Math.random() * 2 - 1;
      if (bitDepth < 32) {
        s = Math.round(s * quantSteps) / quantSteps;
      }
      texData[i] = AcousticStabilizer.flushDenormal(s);
    }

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
    src.start(now);
    src.stop(now + texDuration + 0.01);
  }
}

export const specialEffectsEngine = new SpecialEffectsEngine();
