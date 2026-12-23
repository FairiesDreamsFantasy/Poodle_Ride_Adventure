// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — FM & Subtractive Synthesizer Safe Kernel (Rust)

#![allow(dead_code)]

use std::f64::consts::PI;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum OscWave {
    Sine,
    Saw,
    Square,
    Triangle,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AdsrStage {
    Idle,
    Attack,
    Decay,
    Sustain,
    Release,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SvfMode {
    Lowpass,
    Highpass,
    Bandpass,
    Notch,
}

#[derive(Debug, Clone, Copy)]
pub struct AdsrParams {
    pub attack_s: f64,
    pub decay_s: f64,
    pub sustain_level: f64,
    pub release_s: f64,
}

#[derive(Debug, Clone, Copy)]
pub struct ExponentialAdsr {
    fs: f64,
    params: AdsrParams,
    pub stage: AdsrStage,
    pub level: f64,
}

fn clamp_f(x: f64, lo: f64, hi: f64) -> f64 {
    if !x.is_finite() { lo } else { x.clamp(lo, hi) }
}

pub fn midi_to_hz(midi_note: f64) -> f64 {
    440.0 * 2.0_f64.powf((clamp_f(midi_note, 0.0, 127.0) - 69.0) / 12.0)
}

pub fn polyblep(t: f64, dt: f64) -> f64 {
    if dt <= 0.0 || !dt.is_finite() {
        return 0.0;
    }
    if t < dt {
        let x = t / dt;
        x + x - x * x - 1.0
    } else if t > 1.0 - dt {
        let x = (t - 1.0) / dt;
        x * x + x + x + 1.0
    } else {
        0.0
    }
}

impl ExponentialAdsr {
    pub fn new(sample_rate_hz: f64, params: AdsrParams) -> Self {
        Self {
            fs: clamp_f(sample_rate_hz, 8000.0, 192000.0),
            params: AdsrParams {
                attack_s: clamp_f(params.attack_s, 0.001, 10.0),
                decay_s: clamp_f(params.decay_s, 0.002, 10.0),
                sustain_level: clamp_f(params.sustain_level, 0.0, 1.0),
                release_s: clamp_f(params.release_s, 0.003, 12.0),
            },
            stage: AdsrStage::Idle,
            level: 0.0,
        }
    }

    pub fn gate_on(&mut self) { self.stage = AdsrStage::Attack; }
    pub fn gate_off(&mut self) {
        if self.stage != AdsrStage::Idle {
            self.stage = AdsrStage::Release;
        }
    }

    pub fn tick(&mut self) -> f64 {
        match self.stage {
            AdsrStage::Idle => { self.level = 0.0; 0.0 }
            AdsrStage::Attack => {
                self.level += 1.0 / (self.params.attack_s * self.fs);
                if self.level >= 1.0 {
                    self.level = 1.0;
                    self.stage = AdsrStage::Decay;
                }
                self.level
            }
            AdsrStage::Decay => {
                let c = (-4.60517 / (self.params.decay_s * self.fs)).exp();
                self.level = self.params.sustain_level + (self.level - self.params.sustain_level) * c;
                if (self.level - self.params.sustain_level).abs() < 1.0e-4 {
                    self.level = self.params.sustain_level;
                    self.stage = AdsrStage::Sustain;
                }
                self.level
            }
            AdsrStage::Sustain => { self.level = self.params.sustain_level; self.level }
            AdsrStage::Release => {
                self.level *= (-6.90775 / (self.params.release_s * self.fs)).exp();
                if self.level < 1.0e-4 {
                    self.level = 0.0;
                    self.stage = AdsrStage::Idle;
                }
                self.level
            }
        }
    }
}

#[derive(Debug, Clone, Copy)]
pub struct ZdfSvf {
    k: f64,
    a1: f64,
    a2: f64,
    a3: f64,
    ic1: f64,
    ic2: f64,
}

impl ZdfSvf {
    pub fn new(sample_rate_hz: f64, cutoff_hz: f64, q: f64) -> Self {
        let mut s = Self { k: 1.0, a1: 0.0, a2: 0.0, a3: 0.0, ic1: 0.0, ic2: 0.0 };
        s.set(sample_rate_hz, cutoff_hz, q);
        s
    }

    pub fn set(&mut self, sample_rate_hz: f64, cutoff_hz: f64, q: f64) {
        let fs = clamp_f(sample_rate_hz, 8000.0, 192000.0);
        let fc = clamp_f(cutoff_hz, 18.0, fs * 0.44);
        let g = (PI * fc / fs).tan();
        self.k = 1.0 / clamp_f(q, 0.35, 24.0);
        self.a1 = 1.0 / (1.0 + g * (g + self.k));
        self.a2 = g * self.a1;
        self.a3 = g * self.a2;
    }

    pub fn tick(&mut self, input: f64, mode: SvfMode) -> f64 {
        let v0 = if input.is_finite() { input } else { 0.0 };
        let v3 = v0 - self.ic2;
        let v1 = self.a1 * self.ic1 + self.a2 * v3;
        let v2 = self.ic2 + self.a2 * self.ic1 + self.a3 * v3;
        self.ic1 = 2.0 * v1 - self.ic1;
        self.ic2 = 2.0 * v2 - self.ic2;
        if self.ic1.abs() < 1.0e-24 { self.ic1 = 0.0; }
        if self.ic2.abs() < 1.0e-24 { self.ic2 = 0.0; }
        match mode {
            SvfMode::Lowpass => v2,
            SvfMode::Highpass => v0 - self.k * v1 - v2,
            SvfMode::Bandpass => v1,
            SvfMode::Notch => v0 - self.k * v1,
        }
    }
}
