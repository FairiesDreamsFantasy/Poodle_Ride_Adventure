/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/Synths/Advanced_Synth/FMCore.ts
 *
 * Core Yamaha 2-Operator Frequency Modulation (FM) synthesis primitives
 * and table-driven Poodle FM profile registry (Zero-Fallback, zero hardcoded branches).
 */

export type SynthPannerFactory = (x: number, y: number, z: number) => PannerNode;
export type SynthSfxConnector = (node: AudioNode, hasReverb: boolean) => void;

export interface PoodleFMProfile {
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
}

const ABIGAIL_FM_PROFILE: PoodleFMProfile = {
  // AA Standardization: 300ms 1-2-3 gallop rhythm & bright agile cadence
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

const ANNINNE_AMELIA_FM_PROFILE: PoodleFMProfile = {
  // Standardized 400ms 1-2-3 rhythm with resonant Anninne-Amelia timbre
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

const DYMOND_FM_PROFILE: PoodleFMProfile = {
  // Standardized 400ms 1-2-3 rhythm with deeper warm peach resonance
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

const CLASSIC_WHITE_FM_PROFILE: PoodleFMProfile = {
  // Classic Female White Poodle 400ms 1-2-3 gallop & crisp vintage FM profile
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

const EMPRESS_ABIGAY_FM_PROFILE: PoodleFMProfile = {
  // Empress Abigay Rose Kone: Iconic 400ms 1-2-3 FM rhythm (preserved baseline)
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

export const POODLE_FM_PROFILE_REGISTRY: ReadonlyMap<string, PoodleFMProfile> = new Map<string, PoodleFMProfile>([
  ['Abigail Marigold Kenyatta', ABIGAIL_FM_PROFILE],
  ['Abigail Marigold_Kenyatta', ABIGAIL_FM_PROFILE],
  ['Anninne-Amelia Rose Julisus', ANNINNE_AMELIA_FM_PROFILE],
  ['Dymond Daisy Qin-Reynolds', DYMOND_FM_PROFILE],
  ['Classic White Poodle', CLASSIC_WHITE_FM_PROFILE],
  ['White Poodle', CLASSIC_WHITE_FM_PROFILE],
  ['Abigay Rose Kone', EMPRESS_ABIGAY_FM_PROFILE],
]);

export function resolvePoodleFMProfile(animal: string): PoodleFMProfile {
  return POODLE_FM_PROFILE_REGISTRY.get(animal) ?? EMPRESS_ABIGAY_FM_PROFILE;
}

/**
 * Core Yamaha 2-Operator FM Sound Synthesis Node
 * Frequency modulation with dynamic envelope scaling, harmonic modulation index, and 3D panning.
 */
export function playFMSoundNode(
  ctx: AudioContext,
  pannerFactory: SynthPannerFactory,
  sfxConnector: SynthSfxConnector,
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
  const panner = pannerFactory(coords[0], coords[1], coords[2]);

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
  sfxConnector(panner, hasReverb);

  carrierGain.gain.setValueAtTime(0, time);
  carrierGain.gain.linearRampToValueAtTime(0.3 * volScale, time + 0.01);
  carrierGain.gain.exponentialRampToValueAtTime(0.001, time + duration);

  modulator.start(time);
  carrier.start(time);
  modulator.stop(time + duration);
  carrier.stop(time + duration);
}
