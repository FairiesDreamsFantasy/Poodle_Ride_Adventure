/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * WavePropagationPhysics — Atmospheric Acoustics, Multi-Band ISO 9613-1 Absorption,
 * Doppler Shift, and Ground Reflection Physics.
 */

import { AcousticStabilizer } from './AcousticStabilizer';

export interface AtmosphericConditions {
  tempCelsius: number;
  relativeHumidityPercent: number;
  pressureKpa: number;
}

export interface MultiBandAttenuationResult {
  distanceMeters: number;
  geometricLossDb: number;
  lowBandAlphaDbPerM: number;
  midBandAlphaDbPerM: number;
  highBandAlphaDbPerM: number;
  lowPassCutoffHz: number;
  broadbandLinearGain: number;
}

export class WavePropagationPhysics {
  public static readonly STANDARD_CONDITIONS: AtmosphericConditions = {
    tempCelsius: 20.0,
    relativeHumidityPercent: 50.0,
    pressureKpa: 101.325,
  };

  public static speedOfSoundAir(
    tempCelsius: number = 20.0,
    relativeHumidityPercent: number = 50.0
  ): number {
    const safeT = AcousticStabilizer.clampFinite(tempCelsius, -60, 65, 20.0);
    const humidityFrac = AcousticStabilizer.clampFinite(relativeHumidityPercent, 0, 100, 50.0) * 0.01;
    const drySpeed = 331.3 * Math.sqrt(Math.max(0.1, 1.0 + safeT / 273.15));
    return drySpeed * (1.0 + 0.0016 * humidityFrac);
  }

  public static calculateDopplerShift(
    emittedFreqHz: number,
    sourceVelocityMs: number,
    receiverVelocityMs: number,
    tempCelsius: number = 20.0,
    relativeHumidityPercent: number = 50.0
  ): number {
    const f0 = AcousticStabilizer.clampFinite(emittedFreqHz, 10, 22000, 440);
    const vSrc = AcousticStabilizer.clampFinite(sourceVelocityMs, -250, 250, 0);
    const vRec = AcousticStabilizer.clampFinite(receiverVelocityMs, -250, 250, 0);
    const c = this.speedOfSoundAir(tempCelsius, relativeHumidityPercent);
    const denominator = c - vSrc;
    if (Math.abs(denominator) < 1e-2) {
      return AcousticStabilizer.clampNyquistFrequency(f0 * 4.0);
    }
    const shifted = f0 * ((c + vRec) / denominator);
    return AcousticStabilizer.clampFinite(shifted, 15.0, 22000.0, f0);
  }

  public static calculateAbsorptionCoeffDbPerM(
    freqHz: number,
    conditions: Partial<AtmosphericConditions> = {}
  ): number {
    const f = AcousticStabilizer.clampFinite(freqHz, 20, 20000, 1000);
    const tempC = AcousticStabilizer.clampFinite(conditions.tempCelsius ?? 20, -40, 55, 20);
    const rh = AcousticStabilizer.clampFinite(conditions.relativeHumidityPercent ?? 50, 5, 100, 50);
    const fKhz = f * 0.001;
    const tempRatio = (tempC + 273.15) / 293.15;
    const relaxationFactor = 1.0 + (100 - rh) * 0.008;
    const alpha = (0.00018 * fKhz * fKhz * relaxationFactor) / Math.pow(tempRatio, 0.5);
    return AcousticStabilizer.clampFinite(alpha, 0.00001, 2.5, 0.002);
  }

  public static computeMultiBandAttenuation(
    distanceMeters: number,
    conditions: Partial<AtmosphericConditions> = {}
  ): MultiBandAttenuationResult {
    const d = AcousticStabilizer.clampFinite(distanceMeters, 0.5, 5000, 1.0);
    const geometricLossDb = 20.0 * Math.log10(Math.max(1.0, d));
    const lowAlpha = this.calculateAbsorptionCoeffDbPerM(125, conditions);
    const midAlpha = this.calculateAbsorptionCoeffDbPerM(1000, conditions);
    const highAlpha = this.calculateAbsorptionCoeffDbPerM(6000, conditions);
    const highLossDb = highAlpha * d;
    const lowPassCutoffHz = AcousticStabilizer.clampFinite(
      20000 * Math.exp(-0.045 * highLossDb),
      650,
      20000,
      18000
    );
    const totalMidDb = geometricLossDb + midAlpha * d;
    const broadbandLinearGain = AcousticStabilizer.clampFinite(
      Math.pow(10, -totalMidDb / 20.0),
      0.0005,
      1.0,
      1.0
    );
    return {
      distanceMeters: d,
      geometricLossDb,
      lowBandAlphaDbPerM: lowAlpha,
      midBandAlphaDbPerM: midAlpha,
      highBandAlphaDbPerM: highAlpha,
      lowPassCutoffHz,
      broadbandLinearGain,
    };
  }
}
