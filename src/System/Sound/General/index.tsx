/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Sound/General/index.tsx
 *
 * Core Acoustic Math & Envelope Calibration Helpers for Rasta-Manor Sound System.
 */

export interface AcousticEnvelopeSpec {
  attackSeconds: number;
  decaySeconds: number;
  sustainGain: number;
  releaseSeconds: number;
}

export function clampAudioGain(gain: number, min: number = 0.0001, max: number = 2.0): number {
  if (!Number.isFinite(gain)) return min;
  return Math.max(min, Math.min(max, gain));
}

export function dbToLinearGain(decibels: number): number {
  if (!Number.isFinite(decibels)) return 1.0;
  return Math.pow(10, decibels / 20);
}

export function linearGainToDb(linear: number): number {
  if (!Number.isFinite(linear) || linear <= 0) return -96;
  return 20 * Math.log10(linear);
}

export function createAcousticEnvelopeSpec(
  attackSeconds: number = 0.015,
  decaySeconds: number = 0.12,
  sustainGain: number = 0.6,
  releaseSeconds: number = 0.25
): AcousticEnvelopeSpec {
  return {
    attackSeconds: Math.max(0.001, attackSeconds),
    decaySeconds: Math.max(0.005, decaySeconds),
    sustainGain: clampAudioGain(sustainGain, 0.001, 1.0),
    releaseSeconds: Math.max(0.01, releaseSeconds)
  };
}
