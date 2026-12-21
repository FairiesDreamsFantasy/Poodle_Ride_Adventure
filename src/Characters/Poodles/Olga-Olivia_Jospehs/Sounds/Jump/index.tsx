/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Characters/Poodles/Olga-Olivia_Jospehs/Sounds/Jump/index.tsx
 *
 * Dedicated Non-Crafted Poodle Jump Sound System for Olga-Olivia Jospehs.
 *
 * SCIENTIFIC MANDATE:
 * - Strictly isolated from crafted and classic poodle jump audio systems
 *   (`SFX/Category/Animal/Dog/Poodle/Movement/Jump`, `ClassicSynth`, `AdvancedSynth`).
 * - Produces ordinary real-world poodle jump acoustics: paw-pad push-off scrape,
 *   short canine exertion huff, and staggered front/hind four-paw landing thuds.
 */

export type OlgaSurfaceKind = 'hard' | 'carpet' | 'soft';

function connectOlgaJumpOutput(
  ctx: AudioContext,
  node: AudioNode,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  x: number,
  y: number,
  z: number,
  hasReverb: boolean,
  reverbDelay?: AudioNode | null
): void {
  const panner = createPanner(x, y, z);
  node.connect(panner);
  panner.connect(sfxGain);

  if (hasReverb && reverbDelay) {
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.12, ctx.currentTime);
    node.connect(wet);
    wet.connect(reverbDelay);
  }
}

function playPawScrapeTransient(
  ctx: AudioContext,
  destination: AudioNode,
  startTime: number,
  surface: OlgaSurfaceKind,
  intensity: number
): void {
  const dur = surface === 'soft' ? 0.095 : surface === 'carpet' ? 0.075 : 0.055;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const decay = Math.pow(1 - i / len, 1.5);
    data[i] = (Math.random() * 2 - 1) * decay;
  }

  const src = ctx.createBufferSource();
  src.buffer = buf;

  const filter = ctx.createBiquadFilter();
  if (surface === 'hard') {
    // Ordinary dog claws scratching slightly on hard floor during push-off
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2600, startTime);
    filter.Q.setValueAtTime(1.6, startTime);
  } else if (surface === 'carpet') {
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, startTime);
  } else {
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1350, startTime);
    filter.Q.setValueAtTime(0.9, startTime);
  }

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.22 * intensity, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  src.start(startTime);
}

/**
 * Ordinary real-world standing hop/jump sound for non-crafted poodles (Olga-Olivia).
 */
export function playOlgaOrdinaryJumpSound(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  surface: OlgaSurfaceKind = 'hard',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  hasReverb: boolean = false,
  reverbDelay?: AudioNode | null
): void {
  if (!ctx || !sfxGain) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime;
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0.85, now);
  connectOlgaJumpOutput(ctx, bus, sfxGain, createPanner, x, y, z, hasReverb, reverbDelay);

  // 1. Rear-paw spring push-off (plain damped low-mid thud, non-musical)
  const pushOsc = ctx.createOscillator();
  pushOsc.type = 'triangle';
  pushOsc.frequency.setValueAtTime(115, now);
  pushOsc.frequency.exponentialRampToValueAtTime(165, now + 0.065);
  pushOsc.frequency.exponentialRampToValueAtTime(85, now + 0.14);

  const pushGain = ctx.createGain();
  pushGain.gain.setValueAtTime(0.001, now);
  pushGain.gain.linearRampToValueAtTime(0.32, now + 0.015);
  pushGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  pushOsc.connect(pushGain);
  pushGain.connect(bus);
  pushOsc.start(now);
  pushOsc.stop(now + 0.16);

  // 2. Paw-pad / claw push-off scrape against the real-world surface
  playPawScrapeTransient(ctx, bus, now + 0.008, surface, 0.95);

  // 3. Short ordinary dog breathy "huff" on launch
  const huffDur = 0.08;
  const huffBuf = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * huffDur)), ctx.sampleRate);
  const huffData = huffBuf.getChannelData(0);
  for (let i = 0; i < huffData.length; i++) {
    huffData[i] = (Math.random() * 2 - 1) * Math.sin((i / huffData.length) * Math.PI);
  }
  const huffSrc = ctx.createBufferSource();
  huffSrc.buffer = huffBuf;
  const huffFilter = ctx.createBiquadFilter();
  huffFilter.type = 'bandpass';
  huffFilter.frequency.setValueAtTime(680, now + 0.02);
  huffFilter.Q.setValueAtTime(1.4, now + 0.02);
  const huffGain = ctx.createGain();
  huffGain.gain.setValueAtTime(0.14, now + 0.02);
  huffGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02 + huffDur);

  huffSrc.connect(huffFilter);
  huffFilter.connect(huffGain);
  huffGain.connect(bus);
  huffSrc.start(now + 0.02);
}

/**
 * Ordinary real-world running leap sound for non-crafted poodles (Olga-Olivia).
 * Features a double rear-paw launch + brisk paw scuffle (never crafted aerodynamic jump).
 */
export function playOlgaOrdinaryRunningJumpSound(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  surface: OlgaSurfaceKind = 'hard',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  hasReverb: boolean = false,
  reverbDelay?: AudioNode | null
): void {
  if (!ctx || !sfxGain) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime;
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0.92, now);
  connectOlgaJumpOutput(ctx, bus, sfxGain, createPanner, x, y, z, hasReverb, reverbDelay);

  // Two staggered hind-paw kicks (left hind -> right hind push-off)
  const kickOffsets = [0, 0.055];
  kickOffsets.forEach((offset, idx) => {
    const t = now + offset;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const baseFreq = idx === 0 ? 110 : 132;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, t + 0.055);
    osc.frequency.exponentialRampToValueAtTime(75, t + 0.14);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(idx === 0 ? 0.28 : 0.36, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    osc.connect(g);
    g.connect(bus);
    osc.start(t);
    osc.stop(t + 0.16);

    playPawScrapeTransient(ctx, bus, t + 0.005, surface, idx === 0 ? 0.85 : 1.15);
  });
}

/**
 * Ordinary real-world four-paw landing thud for non-crafted poodles (Olga-Olivia).
 * Front paws touch down first, followed ~48ms later by hind paws.
 */
export function playOlgaOrdinaryLandingThump(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  surface: OlgaSurfaceKind = 'hard',
  x: number = 0,
  y: number = 0,
  z: number = 0,
  hasReverb: boolean = false,
  reverbDelay?: AudioNode | null
): void {
  if (!ctx || !sfxGain) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime;
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0.9, now);
  connectOlgaJumpOutput(ctx, bus, sfxGain, createPanner, x, y, z, hasReverb, reverbDelay);

  const touchdowns = [
    { delay: 0, freq: surface === 'hard' ? 105 : surface === 'carpet' ? 78 : 88, amp: 0.44 },
    { delay: 0.048, freq: surface === 'hard' ? 92 : surface === 'carpet' ? 68 : 76, amp: 0.34 },
  ];

  touchdowns.forEach(({ delay, freq, amp }) => {
    const t = now + delay;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(36, t + 0.11);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    osc.connect(g);
    g.connect(bus);
    osc.start(t);
    osc.stop(t + 0.13);

    playPawScrapeTransient(ctx, bus, t, surface, amp * 1.6);
  });
}
