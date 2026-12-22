/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Characters/Poodles/Olga-Olivia_Jospehs/Sounds/Bark/index.tsx
 *
 * Olga-Olivia Jospehs — Ordinary Real-World Poodle Bark Synthesizer.
 *
 * SCIENTIFIC MANDATE:
 * - Completely isolated from the crafted and classic elegant bark systems
 *   (no 'BOW', no 'Classic_A'/'Classic_AA', no 64-bit elegant bark buffer,
 *   no crafted 120ms/150ms echo relays).
 * - Synthesizes an ordinary, everyday real-world medium poodle bark ("woof/arf"):
 *   short breathy muzzle puff + natural vocal-tract formant resonance + chest thump.
 */

export interface OlgaOrdinaryBarkOptions {
  x?: number;
  y?: number;
  z?: number;
  volumeMultiplier?: number;
  hasReverb?: boolean;
  reverbDelay?: AudioNode | null;
}

export function playOlgaOrdinaryBark(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  options: OlgaOrdinaryBarkOptions = {}
): void {
  if (!ctx || !sfxGain) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const {
    x = 0,
    y = 0,
    z = 0,
    volumeMultiplier = 1.0,
    hasReverb = false,
    reverbDelay = null,
  } = options;

  const now = ctx.currentTime;
  // Subtle natural real-world variation (±4%) so consecutive ordinary barks sound organic
  const pitchJitter = 0.96 + Math.random() * 0.08;
  const barkDuration = 0.165 * (0.95 + Math.random() * 0.1);

  const outputBus = ctx.createGain();
  outputBus.gain.setValueAtTime(0.85 * volumeMultiplier, now);

  const panner = createPanner(x, y, z);
  outputBus.connect(panner);
  panner.connect(sfxGain);

  // Subtle everyday room reflection only when indoors (no crafted echo delays)
  let wetBleed: GainNode | null = null;
  if (hasReverb && reverbDelay) {
    wetBleed = ctx.createGain();
    wetBleed.gain.setValueAtTime(0.16, now);
    outputBus.connect(wetBleed);
    wetBleed.connect(reverbDelay);
  }

  // 1. Vocal Cord Formant Layer (everyday "woof/arf" throat resonance)
  const vocalSaw = ctx.createOscillator();
  const vocalTri = ctx.createOscillator();
  vocalSaw.type = 'sawtooth';
  vocalTri.type = 'triangle';

  const startFreq = 305 * pitchJitter;
  const peakFreq = 415 * pitchJitter;
  const endFreq = 195 * pitchJitter;

  vocalSaw.frequency.setValueAtTime(startFreq, now);
  vocalSaw.frequency.exponentialRampToValueAtTime(peakFreq, now + 0.028);
  vocalSaw.frequency.exponentialRampToValueAtTime(endFreq, now + barkDuration);

  vocalTri.frequency.setValueAtTime(startFreq * 0.5, now);
  vocalTri.frequency.exponentialRampToValueAtTime(peakFreq * 0.5, now + 0.028);
  vocalTri.frequency.exponentialRampToValueAtTime(endFreq * 0.52, now + barkDuration);

  // Mouth/throat formant shaping (real-world canine bandpass + warm lowpass cutoff)
  const throatFormant = ctx.createBiquadFilter();
  throatFormant.type = 'bandpass';
  throatFormant.frequency.setValueAtTime(760 * pitchJitter, now);
  throatFormant.frequency.exponentialRampToValueAtTime(520 * pitchJitter, now + barkDuration);
  throatFormant.Q.setValueAtTime(1.8, now);

  const mouthLowpass = ctx.createBiquadFilter();
  mouthLowpass.type = 'lowpass';
  mouthLowpass.frequency.setValueAtTime(2100, now);
  mouthLowpass.frequency.exponentialRampToValueAtTime(900, now + barkDuration);

  const vocalGain = ctx.createGain();
  vocalGain.gain.setValueAtTime(0.001, now);
  vocalGain.gain.linearRampToValueAtTime(0.46, now + 0.016);
  vocalGain.gain.exponentialRampToValueAtTime(0.24, now + 0.075);
  vocalGain.gain.exponentialRampToValueAtTime(0.001, now + barkDuration);

  vocalSaw.connect(throatFormant);
  vocalTri.connect(throatFormant);
  throatFormant.connect(mouthLowpass);
  mouthLowpass.connect(vocalGain);
  vocalGain.connect(outputBus);

  vocalSaw.start(now);
  vocalTri.start(now);
  vocalSaw.stop(now + barkDuration + 0.02);
  vocalTri.stop(now + barkDuration + 0.02);

  // 2. Breathy Muzzle Chuff / Air Burst (real-world dog bark attack transient)
  const puffDur = 0.055;
  const puffLen = Math.max(1, Math.floor(ctx.sampleRate * puffDur));
  const puffBuf = ctx.createBuffer(1, puffLen, ctx.sampleRate);
  const puffData = puffBuf.getChannelData(0);
  for (let i = 0; i < puffLen; i++) {
    const env = Math.sin((i / puffLen) * Math.PI);
    puffData[i] = (Math.random() * 2 - 1) * env;
  }

  const puffSrc = ctx.createBufferSource();
  puffSrc.buffer = puffBuf;

  const puffFilter = ctx.createBiquadFilter();
  puffFilter.type = 'bandpass';
  puffFilter.frequency.setValueAtTime(1250 * pitchJitter, now);
  puffFilter.Q.setValueAtTime(1.1, now);

  const puffGain = ctx.createGain();
  puffGain.gain.setValueAtTime(0.22, now);
  puffGain.gain.exponentialRampToValueAtTime(0.001, now + puffDur);

  puffSrc.connect(puffFilter);
  puffFilter.connect(puffGain);
  puffGain.connect(outputBus);
  puffSrc.start(now);

  // 3. Chest Resonance Body (grounds the bark like an ordinary medium poodle)
  const chestOsc = ctx.createOscillator();
  chestOsc.type = 'sine';
  chestOsc.frequency.setValueAtTime(220 * pitchJitter, now);
  chestOsc.frequency.exponentialRampToValueAtTime(125 * pitchJitter, now + 0.11);

  const chestGain = ctx.createGain();
  chestGain.gain.setValueAtTime(0.001, now);
  chestGain.gain.linearRampToValueAtTime(0.24, now + 0.012);
  chestGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  chestOsc.connect(chestGain);
  chestGain.connect(outputBus);
  chestOsc.start(now);
  chestOsc.stop(now + 0.13);

  // Deterministic node graph teardown to prevent WebKit CoreAudio memory accumulation
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    try { vocalSaw.onended = null; } catch {}
    const nodes: Array<AudioNode | null> = [
      vocalSaw,
      vocalTri,
      throatFormant,
      mouthLowpass,
      vocalGain,
      puffSrc,
      puffFilter,
      puffGain,
      chestOsc,
      chestGain,
      wetBleed,
      outputBus,
      panner,
    ];
    for (const node of nodes) {
      if (node) {
        try { node.disconnect(); } catch {}
      }
    }
  };
  vocalSaw.onended = cleanup;
  if (typeof setTimeout !== 'undefined') {
    setTimeout(cleanup, Math.ceil((barkDuration + 0.25) * 1000));
  }
}
