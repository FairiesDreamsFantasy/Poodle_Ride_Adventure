/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * CarpetAcoustics — Scientific Viscoelastic Indoor Carpet & Rug Footstep Synthesis
 *
 * Replaces outdoor grass-swish noise pseudoscience on indoor carpets and rugs
 * with authentic porous pile compression:
 *  - Softly ramped low-frequency pile thump (40–62 Hz)
 *  - Strictly low-pass filtered matte textile contact (<= 320 Hz, zero >600 Hz grass hiss)
 *  - Preserves each poodle's authentic cadence & indoor room reverb coupling
 */

const CARPET_NOISE_POOL_SEC = 0.4;
const carpetNoisePoolByCtx = new WeakMap<AudioContext, AudioBuffer>();
let carpetNoisePhase = 0;

function getCarpetNoiseSlice(ctx: AudioContext, duration: number): { buffer: AudioBuffer; offset: number } {
  let buffer = carpetNoisePoolByCtx.get(ctx);
  if (!buffer) {
    const sampleRate = Math.max(8000, Math.round(ctx.sampleRate || 44100));
    const samples = Math.max(1024, Math.floor(sampleRate * CARPET_NOISE_POOL_SEC));
    buffer = ctx.createBuffer(1, samples, sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 0x517cc1b7;
    for (let i = 0; i < samples; i++) {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      data[i] = (seed >>> 0) / 2147483648.0 - 1.0;
    }
    carpetNoisePoolByCtx.set(ctx, buffer);
  }
  carpetNoisePhase = (carpetNoisePhase + 1) & 0xffff;
  const maxOffset = Math.max(0, CARPET_NOISE_POOL_SEC - Math.max(0.05, duration) - 0.02);
  const offset = maxOffset > 0 ? ((carpetNoisePhase * 0.618033988749895) % 1) * maxOffset : 0;
  return { buffer, offset };
}

export function playCarpetStep(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  startTime: number,
  volume: number,
  freq: number,
  hasReverb: boolean,
  duration: number = 0.085
): void {
  const safeStart = Number.isFinite(startTime) ? startTime : ctx.currentTime;
  const safeDur = Math.max(0.05, Math.min(0.18, duration));
  const safeFreq = Math.max(28, Math.min(90, freq * 0.86));

  // 1. Padded low-frequency viscoelastic pile thump
  const osc = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(safeFreq, safeStart);
  osc.frequency.exponentialRampToValueAtTime(Math.max(22, safeFreq * 0.5), safeStart + safeDur);

  thumpGain.gain.setValueAtTime(0.001, safeStart);
  thumpGain.gain.linearRampToValueAtTime(Math.max(0.002, volume * 0.62), safeStart + 0.006);
  thumpGain.gain.exponentialRampToValueAtTime(0.0008, safeStart + safeDur);

  osc.connect(thumpGain);
  sfxConnector(thumpGain, hasReverb);
  osc.start(safeStart);
  osc.stop(safeStart + safeDur + 0.005);

  // 2. Matte low-pass textile pile contact (zero highpass/bandpass grass swish)
  const noiseDur = Math.min(0.085, safeDur * 0.85);
  const { buffer, offset: noiseOffset } = getCarpetNoiseSlice(ctx, noiseDur);
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const lpFilter = ctx.createBiquadFilter();
  lpFilter.type = 'lowpass';
  lpFilter.frequency.setValueAtTime(290, safeStart);
  lpFilter.frequency.exponentialRampToValueAtTime(140, safeStart + noiseDur);
  lpFilter.Q.setValueAtTime(0.65, safeStart);

  const pileGain = ctx.createGain();
  pileGain.gain.setValueAtTime(0.0005, safeStart);
  pileGain.gain.linearRampToValueAtTime(Math.max(0.001, volume * 0.16), safeStart + 0.007);
  pileGain.gain.exponentialRampToValueAtTime(0.0005, safeStart + noiseDur);

  noise.connect(lpFilter);
  lpFilter.connect(pileGain);
  sfxConnector(pileGain, hasReverb);
  noise.start(safeStart, noiseOffset, noiseDur + 0.005);
  noise.stop(safeStart + noiseDur + 0.005);
}

export function playCarpetSlide(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  startTime: number,
  volume: number,
  hasReverb: boolean
): void {
  const safeStart = Number.isFinite(startTime) ? startTime : ctx.currentTime;
  const dur = 0.12;

  // Gentle low-pass brushed pile slide + damped paw pad weight shift
  playCarpetStep(ctx, sfxConnector, safeStart, volume * 0.72, 48, hasReverb, 0.09);

  const { buffer, offset: slideOffset } = getCarpetNoiseSlice(ctx, dur);
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const lpFilter = ctx.createBiquadFilter();
  lpFilter.type = 'lowpass';
  lpFilter.frequency.setValueAtTime(320, safeStart);
  lpFilter.frequency.exponentialRampToValueAtTime(160, safeStart + dur);
  lpFilter.Q.setValueAtTime(0.7, safeStart);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0005, safeStart);
  gain.gain.linearRampToValueAtTime(Math.max(0.001, volume * 0.2), safeStart + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0005, safeStart + dur);

  noise.connect(lpFilter);
  lpFilter.connect(gain);
  sfxConnector(gain, hasReverb);
  noise.start(safeStart, slideOffset, dur + 0.005);
  noise.stop(safeStart + dur + 0.005);
}
